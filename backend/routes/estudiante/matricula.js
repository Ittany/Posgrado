const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// Helper para obtener estudiante
async function getEstudiante(usuario_id) {
  const [[estudiante]] = await db.query('SELECT estudiante_id, mencion_id FROM estudiantes WHERE usuario_id = ?', [usuario_id]);
  return estudiante || null;
}

// POST /api/estudiante/matricula/validar-curso
// Valida si un curso puede agregarse al carrito (restricciones)
router.post('/validar-curso', auth, async (req, res) => {
  try {
    const { usuario_id, curso_semestre_id } = req.body;

    if (req.user.rol !== 'estudiante') return res.status(403).json({ msg: 'Acceso no autorizado' });

    const estudiante = await getEstudiante(usuario_id);
    if (!estudiante) return res.status(404).json({ msg: 'Estudiante no encontrado' });

    // Obtener info curso y semestre
    const [[curso]] = await db.query(
      `SELECT cs.curso_semestre_id, cs.curso_id, c.codigo, c.estado, cs.requisito_codigo, s.anio, s.periodo, s.mencion_id as mencionCurso
       FROM curso_semestre cs
       JOIN cursos c ON c.curso_id = cs.curso_id
       JOIN semestres s ON s.semestre_id = cs.semestre_id
       WHERE cs.curso_semestre_id = ?`,
      [curso_semestre_id]
    );
    if (!curso) return res.status(404).json({ msg: 'Curso no encontrado' });

    if (curso.estado !== 1) return res.status(400).json({ msg: 'Este curso no está activo.' });
    if (curso.mencionCurso !== estudiante.mencion_id) return res.status(400).json({ msg: 'Este curso no pertenece a tu mención.' });

    // Verificar si ya aprobó el curso
    const [aprobado] = await db.query(
      `SELECT 1 FROM notas n
       JOIN matriculas m ON m.matricula_id = n.matricula_id
       JOIN curso_semestre cs ON cs.curso_semestre_id = m.curso_semestre_id
       WHERE m.estudiante_id = ? AND cs.curso_id = ? AND n.estado_notas = 'aprobado'`,
      [estudiante.estudiante_id, curso.curso_id]
    );
    if (aprobado.length) return res.status(400).json({ msg: 'Este curso ya fue aprobado previamente.' });

    // Verificar si ya está matriculado en ese curso_semestre
    const [yaMatriculado] = await db.query(
      'SELECT 1 FROM matriculas WHERE estudiante_id = ? AND curso_semestre_id = ?',
      [estudiante.estudiante_id, curso_semestre_id]
    );
    if (yaMatriculado.length) return res.status(400).json({ msg: 'Ya estás matriculado en este curso.' });

    // Verificar si ya está en carrito
    const [enCarrito] = await db.query(
      'SELECT 1 FROM carrito_matricula WHERE estudiante_id = ? AND curso_semestre_id = ?',
      [estudiante.estudiante_id, curso_semestre_id]
    );
    if (enCarrito.length) return res.status(400).json({ msg: 'El curso ya está añadido en el carrito.' });

    // Validar prerrequisito
    if (curso.requisito_codigo) {
      const [requisitoAprobado] = await db.query(
        `SELECT 1
         FROM notas n
         JOIN matriculas m ON m.matricula_id = n.matricula_id
         JOIN curso_semestre cs ON cs.curso_semestre_id = m.curso_semestre_id
         JOIN cursos c ON c.curso_id = cs.curso_id
         WHERE m.estudiante_id = ? AND c.codigo = ? AND n.estado_notas = 'aprobado'`,
        [estudiante.estudiante_id, curso.requisito_codigo]
      );
      if (!requisitoAprobado.length) return res.status(400).json({ msg: `No has aprobado el curso requisito: ${curso.requisito_codigo}` });
    }

    // Validar que no exista matrícula para ese año y periodo (evitar matrícula duplicada semestre)
    const [matriculaPeriodo] = await db.query(
      `SELECT 1 FROM matriculas m
       JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
       JOIN semestres s ON cs.semestre_id = s.semestre_id
       WHERE m.estudiante_id = ? AND s.anio = ? AND s.periodo = ?`,
      [estudiante.estudiante_id, curso.anio, curso.periodo]
    );
    if (matriculaPeriodo.length) {
      return res.status(400).json({ msg: 'Ya existe una matrícula para este año y periodo. Debes esperar al siguiente semestre.' });
    }

    // Si pasa todas las validaciones, devolver ok
    return res.json({ msg: 'Curso válido para agregar al carrito.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error validando el curso.' });
  }
});

// POST /api/estudiante/matricula/carrito
// Añadir curso al carrito (ejecuta validaciones)
router.post('/carrito', auth, async (req, res) => {
  try {
    const { usuario_id, curso_semestre_id } = req.body;
    if (req.user.rol !== 'estudiante') return res.status(403).json({ msg: 'Acceso no autorizado' });

    // Reusar lógica de validación para evitar inconsistencias
    // Puedes llamar al mismo endpoint validar-curso o replicar la lógica aquí (recomendable extraer función)
    // Aquí para simplicidad, llamamos a la función:
    const validationResponse = await router.handle({
      method: 'POST',
      url: '/validar-curso',
      body: { usuario_id, curso_semestre_id },
      user: req.user
    }, {
      json: (data) => data,
      status: () => ({ json: (data) => { throw { status: 400, message: data.msg } } }),
    }).catch(e => { throw e });

    // Obtener estudiante para obtener datos curso semestre
    const estudiante = await getEstudiante(usuario_id);
    if (!estudiante) return res.status(404).json({ msg: 'Estudiante no encontrado' });

    // Obtener datos curso_semestre para anio y periodo
    const [[curso]] = await db.query(
      `SELECT cs.curso_semestre_id, s.anio, s.periodo
       FROM curso_semestre cs
       JOIN semestres s ON cs.semestre_id = s.semestre_id
       WHERE cs.curso_semestre_id = ?`,
      [curso_semestre_id]
    );
    if (!curso) return res.status(404).json({ msg: 'Curso semestre no encontrado' });

    // Insertar en carrito
    await db.query(
      `INSERT INTO carrito_matricula (estudiante_id, curso_semestre_id, anio, periodo) VALUES (?, ?, ?, ?)`,
      [estudiante.estudiante_id, curso_semestre_id, curso.anio, curso.periodo]
    );

    res.json({ msg: 'Curso añadido al carrito para matrícula.' });
  } catch (error) {
    if (error.status === 400) return res.status(400).json({ msg: error.message });
    if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ msg: 'El curso ya está añadido en el carrito.' });

    console.error(error);
    res.status(500).json({ msg: 'Error al añadir curso al carrito.' });
  }
});

// GET /api/estudiante/matricula/carrito/:usuario_id/:anio/:periodo
// Obtener cursos en carrito para un semestre
router.get('/carrito/:usuario_id/:anio/:periodo', auth, async (req, res) => {
  try {
    const { usuario_id, anio, periodo } = req.params;
    if (req.user.rol !== 'estudiante') return res.status(403).json({ msg: 'Acceso no autorizado' });

    const estudiante = await getEstudiante(usuario_id);
    if (!estudiante) return res.status(404).json({ msg: 'Estudiante no encontrado' });

    const [cursosCarrito] = await db.query(
      `SELECT cm.curso_semestre_id, c.codigo, c.nombre, cm.anio, cm.periodo
       FROM carrito_matricula cm
       JOIN curso_semestre cs ON cm.curso_semestre_id = cs.curso_semestre_id
       JOIN cursos c ON cs.curso_id = c.curso_id
       WHERE cm.estudiante_id = ? AND cm.anio = ? AND cm.periodo = ?`,
      [estudiante.estudiante_id, anio, periodo]
    );

    res.json(cursosCarrito);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error al obtener cursos del carrito.' });
  }
});

// POST /api/estudiante/matricula/matricular
// Matricular todos los cursos del carrito validando restricciones
router.post('/matricular', auth, async (req, res) => {
  const { usuario_id, anio, periodo, cursos } = req.body;
  if (req.user.rol !== 'estudiante') return res.status(403).json({ msg: 'Acceso no autorizado' });

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [rowsEstudiante] = await connection.execute('SELECT estudiante_id, mencion_id FROM estudiantes WHERE usuario_id = ?', [usuario_id]);
    if (!rowsEstudiante.length) throw new Error('Estudiante no encontrado');
    const estudiante_id = rowsEstudiante[0].estudiante_id;
    const mencionEstudiante = rowsEstudiante[0].mencion_id;

    // Validar que no exista matrícula previa para ese año y periodo
    const [matriculaExistente] = await connection.execute(
      `SELECT 1 FROM matriculas m
       JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
       JOIN semestres s ON cs.semestre_id = s.semestre_id
       WHERE m.estudiante_id = ? AND s.anio = ? AND s.periodo = ?`,
      [estudiante_id, anio, periodo]
    );
    if (matriculaExistente.length > 0) throw new Error('Ya existe matrícula para este año y periodo.');

    // Validar cada curso antes de matricular
    for (const curso_semestre_id of cursos) {
      // Obtener info curso
      const [[curso]] = await connection.execute(
        `SELECT cs.curso_semestre_id, cs.curso_id, c.codigo, c.estado, cs.requisito_codigo, s.anio, s.periodo, s.mencion_id as mencionCurso
         FROM curso_semestre cs
         JOIN cursos c ON c.curso_id = cs.curso_id
         JOIN semestres s ON s.semestre_id = cs.semestre_id
         WHERE cs.curso_semestre_id = ?`,
        [curso_semestre_id]
      );
      if (!curso) throw new Error(`Curso semestre ${curso_semestre_id} no encontrado.`);
      if (curso.estado !== 1) throw new Error(`Curso ${curso.codigo} no está activo.`);
      if (curso.mencionCurso !== mencionEstudiante) throw new Error(`Curso ${curso.codigo} no pertenece a tu mención.`);

      // Verificar si ya aprobado
      const [aprobado] = await connection.execute(
        `SELECT 1 FROM notas n
         JOIN matriculas m ON m.matricula_id = n.matricula_id
         JOIN curso_semestre cs ON cs.curso_semestre_id = m.curso_semestre_id
         WHERE m.estudiante_id = ? AND cs.curso_id = ? AND n.estado_notas = 'aprobado'`,
        [estudiante_id, curso.curso_id]
      );
      if (aprobado.length) throw new Error(`Curso ${curso.codigo} ya fue aprobado.`);

      // Verificar si ya matriculado
      const [yaMatriculado] = await connection.execute(
        `SELECT 1 FROM matriculas WHERE estudiante_id = ? AND curso_semestre_id = ?`,
        [estudiante_id, curso_semestre_id]
      );
      if (yaMatriculado.length) throw new Error(`Curso ${curso.codigo} ya está matriculado.`);

      // Validar prerrequisito si existe
      if (curso.requisito_codigo) {
        const [requisitoAprobado] = await connection.execute(
          `SELECT 1
           FROM notas n
           JOIN matriculas m ON m.matricula_id = n.matricula_id
           JOIN curso_semestre cs ON cs.curso_semestre_id = m.curso_semestre_id
           JOIN cursos c ON c.curso_id = cs.curso_id
           WHERE m.estudiante_id = ? AND c.codigo = ? AND n.estado_notas = 'aprobado'`,
          [estudiante_id, curso.requisito_codigo]
        );
        if (!requisitoAprobado.length) throw new Error(`No has aprobado el requisito ${curso.requisito_codigo} para el curso ${curso.codigo}.`);
      }

      // Insertar matrícula
      await connection.execute(
        'INSERT INTO matriculas (estudiante_id, curso_semestre_id) VALUES (?, ?)',
        [estudiante_id, curso_semestre_id]
      );
    }

    // Borrar carrito para ese estudiante y semestre
    await connection.execute(
      'DELETE FROM carrito_matricula WHERE estudiante_id = ? AND anio = ? AND periodo = ?',
      [estudiante_id, anio, periodo]
    );

    await connection.commit();

    res.json({ msg: 'Matrícula realizada con éxito.' });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(400).json({ msg: error.message || 'Error al matricular cursos.' });
  } finally {
    connection.release();
  }
});

module.exports = router;
