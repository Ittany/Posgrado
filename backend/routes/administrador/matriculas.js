// BACKEND - rutas/matriculas.js
const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// 1. Listar estudiantes activos con sus menciones
router.get('/listar-estudiantes',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const sql = `
      SELECT 
        e.estudiante_id, u.nombres, u.apellidos, u.dni, m.nombre AS mencion
      FROM (
        SELECT * FROM usuarios 
        WHERE rol = 'estudiante' AND activo = 1
      ) AS u
      JOIN estudiantes e ON u.usuario_id = e.usuario_id
      JOIN menciones m ON e.mencion_id = m.mencion_id
      WHERE e.estado_academico = 'activo'
      ORDER BY m.nombre, u.apellidos;
    `;

    const [estudiantes] = await db.query(sql);
    res.json(estudiantes);
  } catch (error) {
    console.error('Error al obtener estudiantes activos:', error);
    res.status(500).json({ error: 'Error al obtener estudiantes activos' });
  }
});

// 2. Obtener historial académico del estudiante
router.get('/historial/:estudianteId', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { estudianteId } = req.params;
  try {
    const sql = `
      SELECT m.matricula_id, c.nombre AS curso, cs.codigo, s.numero AS semestre,
             n.promedio, n.estado_notas, cs.requisito_codigo
      FROM matriculas m
      JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      LEFT JOIN notas n ON m.matricula_id = n.matricula_id
      WHERE m.estudiante_id = ?
      ORDER BY s.numero, c.codigo;
    `;
    const [historial] = await db.query(sql, [estudianteId]);
    res.json(historial);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener historial de matrícula' });
  }
});

// 3. Obtener detalle del estudiante y cursos disponibles (mejorado con año y periodo)
router.get('/:estudianteId/detalle',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { estudianteId } = req.params;

  try {
    const [estData] = await db.query(
      `SELECT e.estudiante_id, u.nombres, u.apellidos, u.dni, m.*
       FROM estudiantes e
       JOIN usuarios u ON e.usuario_id = u.usuario_id
       JOIN menciones m ON e.mencion_id = m.mencion_id
       WHERE e.estudiante_id = ?`, [estudianteId]
    );

    if (!estData.length) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const estudiante = estData[0];

    // Historial académico del estudiante
    const [historial] = await db.query(
      `SELECT cs.curso_semestre_id, c.codigo, c.nombre AS curso, s.numero AS semestre,
              s.anio, s.periodo, cs.creditos, cs.requisito_codigo, n.promedio, n.estado_notas
       FROM matriculas m
       JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
       JOIN cursos c ON cs.curso_id = c.curso_id
       JOIN semestres s ON cs.semestre_id = s.semestre_id
       LEFT JOIN notas n ON m.matricula_id = n.matricula_id
       WHERE m.estudiante_id = ?
       ORDER BY s.numero, c.codigo;
      `, [estudianteId]
    );

    const historialMap = {};
    historial.forEach((row) => {
      historialMap[row.codigo] = row.estado_notas;
    });

    // Cursos disponibles
    const [cursos] = await db.query(
      `SELECT cs.*, c.codigo, c.nombre, s.anio, s.periodo, s.numero AS semestre
       FROM curso_semestre cs
       JOIN cursos c ON cs.curso_id = c.curso_id
       JOIN semestres s ON cs.semestre_id = s.semestre_id
       WHERE s.mencion_id = ?`, [estudiante.mencion_id]
    );

    const cursosConEstado = cursos.map((c) => {
      const estadoRequisito = c.requisito_codigo
        ? historialMap[c.requisito_codigo] || 'no cursado'
        : null;

      return {
        ...c,
        yaAprobado: historialMap[c.codigo] === 'aprobado',
        yaCursando: historialMap[c.codigo] === 'cursando',
        requisitoNoCumplido: c.requisito_codigo && estadoRequisito !== 'aprobado',
      };
    });

    res.json({
      estudiante: {
        nombres: estudiante.nombres,
        apellidos: estudiante.apellidos,
        dni: estudiante.dni,
      },
      mencion: {
        nombre: estudiante.nombre,
        tipo: estudiante.tipo,
      },
      cursosDisponibles: cursosConEstado,
      historial
    });
  } catch (error) {
    console.error("Error en detalle de matrícula:", error);
    res.status(500).json({ error: "Error al cargar detalle del estudiante" });
  }
});
// 4. Registrar matrícula con estado en notas
router.post('/registrar', auth,  async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { estudianteId, cursosSeleccionados } = req.body;

  try {
    const fecha = new Date().toISOString().split('T')[0];

    for (let cursoId of cursosSeleccionados) {
      const [matriculaResult] = await db.query(
        'INSERT INTO matriculas (estudiante_id, curso_semestre_id, fecha) VALUES (?, ?, ?)',
        [estudianteId, cursoId, fecha]
      );

      const matriculaId = matriculaResult.insertId;

      await db.query(
        'INSERT INTO notas (matricula_id, estado_notas) VALUES (?, ?)',
        [matriculaId, 'cursando']
      );
    }

    res.json({ mensaje: 'Matrícula registrada con éxito' });
  } catch (error) {
    console.error('Error al registrar matrícula', error);
    res.status(500).json({ error: 'Error al registrar matrícula' });
  }
});
// 5. Listar estudiantes filtrados por año y periodo
router.get('/menciones',auth,  async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [rows] = await db.query(`SELECT mencion_id, nombre FROM menciones WHERE estado = 1`);
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener menciones:', err);
    res.status(500).json({ error: 'Error al obtener menciones' });
  }
});

module.exports = router;
