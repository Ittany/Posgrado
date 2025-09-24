const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// POST /api/admin/crear-administrador
router.post('/', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const { dni, nombres, apellidos } = req.body;

    // Verificar si ya existe el DNI
    const [existe] = await db.query('SELECT * FROM usuarios WHERE dni = ?', [dni]);
    if (existe.length > 0) {
      return res.status(400).json({ message: 'DNI ya registrado' });
    }

    const passwordHash = await bcrypt.hash(dni, 10); // contraseña por defecto = dni

    await db.query(`
      INSERT INTO usuarios (dni, password_hash, nombres, apellidos, rol, activo)
      VALUES (?, ?, ?, ?, 'administrador', true)
    `, [dni, passwordHash, nombres, apellidos]);

    res.status(201).json({ message: 'Administrador creado exitosamente' });
  } catch (err) {
    console.error('Error al crear administrador:', err);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
