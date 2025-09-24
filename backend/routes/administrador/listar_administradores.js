const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');
// GET /api/admin/listar-administradores
router.get('/', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [administradores] = await db.query(`
      SELECT usuario_id, dni, nombres, apellidos, activo
      FROM usuarios
      WHERE rol = 'administrador'
      ORDER BY apellidos, nombres
    `);

    res.json(administradores);
  } catch (err) {
    console.error('Error al listar administradores:', err);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
