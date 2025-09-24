const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// GET /api/admin/crear-estudiante/menciones
router.get('/menciones', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const [menciones] = await db.query('SELECT mencion_id, nombre, tipo FROM menciones WHERE estado = 1');
    res.status(200).json(menciones);
  } catch (error) {
    console.error('Error al obtener menciones:', error);
    res.status(500).json({ message: 'Error al cargar menciones' });
  }
});

// POST /api/usuarios/crear-estudiante
router.post('/', auth, async (req, res) => {
   if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const { dni, nombres, apellidos, mencion_id } = req.body;

    // Verificar si el DNI ya existe
    const [existe] = await db.query('SELECT * FROM usuarios WHERE dni = ?', [dni]);
    if (existe.length > 0) {
      return res.status(400).json({ message: 'DNI ya registrado' });
    }

    const passwordHash = await bcrypt.hash(dni, 10); // Contraseña por defecto = DNI

    // Insertar en tabla usuarios
    const [usuarioResult] = await db.query(
      'INSERT INTO usuarios (dni, password_hash, nombres, apellidos, rol, activo) VALUES (?, ?, ?, ?, ?, ?)',
      [dni, passwordHash, nombres, apellidos, 'estudiante', 1]
    );

    const usuario_id = usuarioResult.insertId;

    // Insertar en tabla estudiantes
    await db.query(
      'INSERT INTO estudiantes (usuario_id, mencion_id, estado_academico) VALUES (?, ?, ?)',
      [usuario_id, mencion_id, 'activo']
    );

    res.status(201).json({ message: 'Estudiante creado exitosamente' });
  } catch (err) {
    console.error('Error al crear estudiante:', err);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
