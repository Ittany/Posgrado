const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../../config/db');
const auth = require('../../middlewares/auth');

// Cambiar contraseña
router.post('/',auth, async (req, res) => {
    if (req.user.rol !== 'estudiante') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { usuario_id, nuevaClave } = req.body;

  if (!usuario_id) {
    return res.status(400).json({ error: 'ID de usuario faltante.' });
  }

  const claveLimpia = nuevaClave?.trim();

  if (!claveLimpia) {
    return res.status(200).json({ mensaje: 'Contraseña no cambiada porque estaba vacía.' });
  }

  if (claveLimpia.length < 8) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres.' });
  }

  try {
    const hash = await bcrypt.hash(claveLimpia, 10);
    await pool.query(
      'UPDATE usuarios SET password_hash = ? WHERE usuario_id = ?',
      [hash, usuario_id]
    );
    res.json({ mensaje: 'Contraseña actualizada correctamente.' });
  } catch (err) {
    console.error('❌ Error al cambiar contraseña:', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// Ver perfil del estudiante (solo lectura)
router.get('/:usuario_id',auth, async (req, res) => {
    if (req.user.rol !== 'estudiante') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { usuario_id } = req.params;

  try {
    const [rows] = await pool.query(`
      SELECT 
        u.nombres, 
        u.apellidos, 
        u.dni, 
        e.estado_academico, 
        m.nombre AS mencion
      FROM usuarios u
      JOIN estudiantes e ON u.usuario_id = e.usuario_id
      JOIN menciones m ON e.mencion_id = m.mencion_id
      WHERE u.usuario_id = ?
    `, [usuario_id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Estudiante no encontrado.' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('❌ Error al obtener perfil:', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

module.exports = router;
