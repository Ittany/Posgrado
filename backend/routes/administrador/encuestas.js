const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');


// Crear encuesta y asignar a todas las matrículas de ese curso_semestre
router.post('/crear', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { nombre, curso_semestre_id, preguntas } = req.body;

  if (!nombre || !curso_semestre_id || !Array.isArray(preguntas) || preguntas.length === 0) {
    return res.status(400).json({ error: 'Datos incompletos para crear encuesta' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [matriculas] = await conn.query(
      'SELECT matricula_id FROM matriculas WHERE curso_semestre_id = ?',
      [curso_semestre_id]
    );

    const encuestaIds = [];

    for (const m of matriculas) {
      const [result] = await conn.query(
        'INSERT INTO encuestas (nombre, matricula_id, estado) VALUES (?, ?, ?)',
        [nombre, m.matricula_id, 'activo']
      );
      encuestaIds.push(result.insertId);
    }

    for (let i = 0; i < preguntas.length; i++) {
      await conn.query(
        'INSERT INTO preguntas_encuesta (encuesta_id, pregunta_numero, texto) VALUES (?, ?, ?)',
        [encuestaIds[0], i + 1, preguntas[i]]
      );
    }

    await conn.commit();
    res.json({ mensaje: 'Encuesta creada correctamente', cantidad: encuestaIds.length });
  } catch (error) {
    await conn.rollback();
    console.error('Error al crear encuesta:', error);
    res.status(500).json({ error: 'Error al crear encuesta' });
  } finally {
    conn.release();
  }
});

// Actualizar preguntas de una encuesta existente
router.put('/:encuesta_id/preguntas', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { encuesta_id } = req.params;
  const { preguntas } = req.body;

  if (!Array.isArray(preguntas) || preguntas.length === 0) {
    return res.status(400).json({ error: 'Preguntas inválidas o vacías' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query('DELETE FROM preguntas_encuesta WHERE encuesta_id = ?', [encuesta_id]);

    for (let i = 0; i < preguntas.length; i++) {
      await conn.query(
        'INSERT INTO preguntas_encuesta (encuesta_id, pregunta_numero, texto) VALUES (?, ?, ?)',
        [encuesta_id, i + 1, preguntas[i]]
      );
    }

    await conn.commit();
    res.json({ mensaje: 'Preguntas actualizadas correctamente' });
  } catch (error) {
    await conn.rollback();
    console.error('Error al actualizar preguntas:', error);
    res.status(500).json({ error: 'Error al actualizar preguntas' });
  } finally {
    conn.release();
  }
});

// Listar encuestas agrupadas por nombre y curso_semestre
router.get('/listar', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const sql = `
      SELECT 
        MIN(e.encuesta_id) AS encuesta_id,
        e.nombre,
        MAX(e.fecha) AS fecha,
        e.estado,
        cs.curso_semestre_id,
        c.nombre AS curso,
        s.anio,
        s.periodo
      FROM encuestas e
      JOIN matriculas m ON e.matricula_id = m.matricula_id
      JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      GROUP BY e.nombre, cs.curso_semestre_id
      ORDER BY fecha DESC
    `;
    const [result] = await db.query(sql);
    res.json(result);
  } catch (error) {
    console.error('Error al listar encuestas:', error);
    res.status(500).json({ error: 'Error al obtener encuestas' });
  }
});

// Cambiar estado de encuestas por nombre
router.put('/:nombre/estado', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { nombre } = req.params;
  const { nuevoEstado } = req.body;

  if (!['activo', 'cancelado', 'finalizado'].includes(nuevoEstado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  try {
    if (nuevoEstado === 'cancelado') {
      await db.query('UPDATE encuestas SET estado = ? WHERE nombre = ?', [nuevoEstado, nombre]);
    } else if (nuevoEstado === 'finalizado') {
      await db.query(`
        UPDATE encuestas 
        SET estado = CASE 
          WHEN estado = 'activo' THEN 'no respondido'
          ELSE estado
        END
        WHERE nombre = ?
      `, [nombre]);
    }

    res.json({ mensaje: `Estado actualizado a '${nuevoEstado}'` });
  } catch (error) {
    console.error('Error al cambiar estado de encuesta:', error);
    res.status(500).json({ error: 'Error al cambiar estado de encuesta' });
  }
});

// Obtener preguntas de una encuesta
router.get('/:encuesta_id/preguntas', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { encuesta_id } = req.params;
  try {
    const [preguntas] = await db.query(
      'SELECT pregunta_numero, texto FROM preguntas_encuesta WHERE encuesta_id = ? ORDER BY pregunta_numero',
      [encuesta_id]
    );
    res.json(preguntas);
  } catch (error) {
    console.error('Error al obtener preguntas:', error);
    res.status(500).json({ error: 'Error al obtener preguntas' });
  }
});

// Obtener todas las menciones
router.get('/menciones', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [rows] = await db.query('SELECT mencion_id, nombre FROM menciones WHERE estado = 1');
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener menciones:', error);
    res.status(500).json({ error: 'Error al obtener menciones' });
  }
});

// Obtener cursos por mención incluyendo año y periodo
router.get('/cursos-semestre', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { mencion_id } = req.query;
  try {
    const sql = `
      SELECT 
        cs.curso_semestre_id, 
        c.nombre, 
        s.anio, 
        s.periodo
      FROM curso_semestre cs
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      WHERE s.mencion_id = ?
      ORDER BY s.anio DESC, s.periodo DESC
    `;
    const [rows] = await db.query(sql, [mencion_id]);
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener cursos por mención:', error);
    res.status(500).json({ error: 'Error al obtener cursos por mención' });
  }
});

module.exports = router;
