// backend/routes/administrador/curso.js
const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');


// Obtener todas las menciones
router.get('/menciones', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [rows] = await db.query('SELECT * FROM menciones');
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error al obtener menciones:', err);
    res.status(500).json({ message: 'Error al obtener menciones' });
  }
});

// Obtener todos los semestres con nombre de mención
router.get('/semestres', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [rows] = await db.query(
      'SELECT s.*, m.nombre AS mencion_nombre FROM semestres s JOIN menciones m ON s.mencion_id = m.mencion_id'
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error al obtener semestres:', err);
    res.status(500).json({ message: 'Error al obtener semestres' });
  }
});

// ✅ Obtener todos los cursos
router.get('/cursos', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [rows] = await db.query('SELECT * FROM cursos');
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error al obtener cursos:', err);
    res.status(500).json({ message: 'Error al obtener cursos' });
  }
});


// ✅ Obtener cursos asignados a un semestre específico
router.get('/curso-semestre/:semestre_id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { semestre_id } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT cs.*, c.nombre AS nombre_curso, c.codigo
       FROM curso_semestre cs
       JOIN cursos c ON cs.curso_id = c.curso_id
       WHERE cs.semestre_id = ?`,
      [semestre_id]
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error al obtener cursos por semestre:', err);
    res.status(500).json({ message: 'Error al obtener cursos por semestre' });
  }
});

// Asignar curso a semestre
router.post('/curso-semestre', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { curso_id, semestre_id } = req.body;
  try {
    await db.query(
      `INSERT INTO curso_semestre (curso_id, semestre_id, ht, hp, th, creditos, requisito_codigo, nombre_profesor)
       VALUES (?, ?, 2, 2, 4, 3, NULL, 'No Asignado')`,
      [curso_id, semestre_id]
    );
    res.status(201).json({ message: 'Curso asignado correctamente' });
  } catch (err) {
    console.error('Error al asignar curso:', err);
    res.status(500).json({ message: 'Error al asignar curso' });
  }
});

// Actualizar datos de curso_semestre
router.put('/curso-semestre/:id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { id } = req.params;
  const { ht, hp, th, creditos, requisito_codigo, nombre_profesor } = req.body;

  try {
    await db.query(
      `UPDATE curso_semestre
       SET ht = ?, hp = ?, th = ?, creditos = ?, requisito_codigo = ?, nombre_profesor = ?
       WHERE curso_semestre_id = ?`,
      [ht, hp, th, creditos, requisito_codigo || null, nombre_profesor || 'No Asignado', id]
    );
    res.status(200).json({ message: 'Curso del semestre actualizado correctamente' });
  } catch (err) {
    console.error('Error al actualizar curso del semestre:', err);
    res.status(500).json({ message: 'Error al actualizar curso del semestre' });
  }
});

// backend/routes/administrador/curso.js
router.get('/todos', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [rows] = await db.query('SELECT nombre FROM cursos ORDER BY nombre');
    res.json(rows);
  } catch (error) {
    console.error('Error al listar cursos:', error);
    res.status(500).json({ error: 'Error al listar cursos' });
  }
});

module.exports = router;