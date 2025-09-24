// --- BACKEND: listar-estudiantes.js ---
const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');


router.get('/', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [estudiantes] = await db.query(`
      SELECT 
        u.usuario_id, u.dni, u.nombres, u.apellidos, u.activo,
        e.estudiante_id, e.estado_academico, e.mencion_id,
        m.nombre AS mencion_nombre, m.tipo
      FROM usuarios u
      JOIN estudiantes e ON u.usuario_id = e.usuario_id
      JOIN menciones m ON e.mencion_id = m.mencion_id
      WHERE u.rol = 'estudiante'
      ORDER BY u.apellidos, u.nombres
    `);
    res.json(estudiantes);
  } catch (err) {
    console.error('Error al listar estudiantes:', err);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
