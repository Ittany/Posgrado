const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// Crear semestre
router.post('/crear', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { mencion_id, numero, anio, estado, periodo } = req.body;

  if (!mencion_id || !numero || !anio) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  try {
    if (!periodo) {
      // No se envió periodo → que use el valor por defecto de la BD
      await db.query(
        'INSERT INTO semestres (mencion_id, numero, anio, estado) VALUES (?, ?, ?, ?)',
        [mencion_id, numero, anio, estado || 'activo']
      );
    } else {
      // Se envió periodo → lo incluimos explícitamente
      await db.query(
        'INSERT INTO semestres (mencion_id, numero, anio, estado, periodo) VALUES (?, ?, ?, ?, ?)',
        [mencion_id, numero, anio, estado || 'activo', periodo]
      );
    }

    res.status(200).json({ mensaje: 'Semestre creado correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al insertar semestre' });
  }
});

// Listar semestres
router.get('/listar', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const query = `SELECT s.*, m.nombre AS mencion_nombre FROM semestres s JOIN menciones m ON s.mencion_id = m.mencion_id`;
  try {
    const [result] = await db.query(query);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: 'Error al listar semestres' });
  }
});

// Editar semestre
router.put('/editar/:id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
const { mencion_id, numero, anio, estado, periodo } = req.body;
  const id = req.params.id;

  try {
    await db.query(
  'UPDATE semestres SET mencion_id = ?, numero = ?, anio = ?, estado = ?, periodo = ? WHERE semestre_id = ?',
    [mencion_id, numero, anio, estado, periodo, id]
  );
    res.status(200).json({ mensaje: 'Semestre actualizado correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al editar semestre' });
  }
});

// Eliminar semestre
router.delete('/eliminar/:id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { id } = req.params;
  try {
    await db.query('DELETE FROM semestres WHERE semestre_id = ?', [id]);
    res.status(200).json({ mensaje: 'Semestre eliminado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar semestre' });
  }
});

module.exports = router;
