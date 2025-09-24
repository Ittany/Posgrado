const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');


// Crear curso
router.post('/crear', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { codigo, nombre, estado } = req.body;

  if (!codigo || !nombre) {
    return res.status(400).json({ error: 'Código y nombre son obligatorios' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO cursos (codigo, nombre, estado) VALUES (?, ?, ?)',
      [codigo, nombre, estado ?? 1]
    );
    res.status(200).json({ mensaje: 'Curso creado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al insertar curso' });
  }
});

// Listar cursos
router.get('/listar', auth, async (req, res) => {
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [result] = await db.query('SELECT * FROM cursos');
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: 'Error al listar cursos' });
  }
});

// Editar curso
router.put('/editar/:id', auth, async (req, res) => {
  if (req.user.rol !== 'administrador') {
  return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  
  const { codigo, nombre, estado } = req.body;
  const id = req.params.id;

  try {
    const [result] = await db.query(
      'UPDATE cursos SET codigo = ?, nombre = ?, estado = ? WHERE curso_id = ?',
      [codigo, nombre, estado, id]
    );
    res.status(200).json({ mensaje: 'Curso actualizado correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar curso' });
  }
});

module.exports = router;
