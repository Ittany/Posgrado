const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// Listar estudiantes agrupados por semestre (orden descendente)
router.get('/estudiantes',  auth,async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const sql = `
      SELECT 
        u.usuario_id,
        u.nombres,
        u.apellidos,
        u.dni,  -- 👈 AÑADIDO
        s.anio,
        s.periodo
      FROM usuarios u
      JOIN estudiantes e ON u.usuario_id = e.usuario_id
      JOIN matriculas m ON e.estudiante_id = m.estudiante_id
      JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      GROUP BY u.usuario_id, s.anio, s.periodo
      ORDER BY s.anio DESC, s.periodo DESC
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Error al listar estudiantes por semestre:', error);
    res.status(500).json({ error: 'Error al obtener estudiantes' });
  }
});

// Listar encuestas por estudiante
router.get('/encuestas/:usuario_id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { usuario_id } = req.params;
  try {
    const sql = `
      SELECT 
        e.encuesta_id,
        e.nombre,
        e.estado,
        e.fecha,
        c.nombre AS curso,
        s.anio,
        s.periodo
      FROM encuestas e
      JOIN matriculas m ON e.matricula_id = m.matricula_id
      JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      JOIN estudiantes est ON m.estudiante_id = est.estudiante_id
      WHERE est.usuario_id = ?
      ORDER BY s.anio DESC, s.periodo DESC, e.fecha DESC
    `;
    const [rows] = await db.query(sql, [usuario_id]);
    res.json(rows);
  } catch (error) {
    console.error('Error al listar encuestas por estudiante:', error);
    res.status(500).json({ error: 'Error al obtener encuestas' });
  }
});

// Obtener respuestas si la encuesta está finalizada
router.get('/detalle/:encuesta_id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { encuesta_id } = req.params;
  try {
    const [[estadoRow]] = await db.query('SELECT estado FROM encuestas WHERE encuesta_id = ?', [encuesta_id]);
    if (!estadoRow) {
      return res.status(404).json({ error: 'Encuesta no encontrada' });
    }

    const sql = `
      SELECT p.pregunta_numero, p.texto, r.valor
      FROM preguntas_encuesta p
      LEFT JOIN respuestas_encuesta r ON p.encuesta_id = r.encuesta_id AND p.pregunta_numero = r.pregunta_numero
      WHERE p.encuesta_id = ?
      ORDER BY p.pregunta_numero
    `;
    const [respuestas] = await db.query(sql, [encuesta_id]);

    res.json({ estado: estadoRow.estado, respuestas });
  } catch (error) {
    console.error('Error al obtener respuestas:', error);
    res.status(500).json({ error: 'Error al obtener respuestas' });
  }
});

module.exports = router;
