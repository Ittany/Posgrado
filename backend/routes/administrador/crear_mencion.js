const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// Crear mención
router.post('/crear', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { nombre, tipo, duracion_anios, estado } = req.body;
  if (!nombre || !tipo) return res.status(400).json({ error: 'Faltan campos obligatorios' });

  try {
    await db.query(
      'INSERT INTO menciones (nombre, tipo, duracion_anios, estado) VALUES (?, ?, ?, ?)',
      [nombre, tipo, duracion_anios || 2, estado ?? 1]
    );
    res.status(200).json({ mensaje: 'Mención creada correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al insertar mención' });
  }
});

// Listar menciones
router.get('/listar', auth, async (req, res) => {
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [result] = await db.query('SELECT * FROM menciones');
    res.status(200).json(result);
  } catch (err) {
    console.error('Error al listar menciones:', err);
    res.status(500).json({ error: 'Error al obtener menciones' });
  }
});

// Editar mención
router.put('/editar/:id', auth, async (req, res) => {
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { nombre, tipo, duracion_anios, estado } = req.body;
  const id = req.params.id;

  try {
    await db.query(
      'UPDATE menciones SET nombre = ?, tipo = ?, duracion_anios = ?, estado = ? WHERE mencion_id = ?',
      [nombre, tipo, duracion_anios, estado, id]
    );
    res.status(200).json({ mensaje: 'Mención actualizada correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al editar mención' });
  }
});

module.exports = router;
