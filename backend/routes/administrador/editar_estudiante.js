// --- BACKEND: editar-estudiante.js ---
const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const bcrypt = require('bcrypt');
const auth = require('../../middlewares/auth');


// PUT /api/admin/editar-estudiante/:id
router.put('/:id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const usuario_id = req.params.id;
  const { dni, nombres, apellidos, password, activo, mencion_id, estado_academico } = req.body;

  try {
    const userFields = [];
    const userValues = [];

    if (dni !== undefined) {
      userFields.push('dni = ?');
      userValues.push(dni);
    }
    if (nombres !== undefined) {
      userFields.push('nombres = ?');
      userValues.push(nombres);
    }
    if (apellidos !== undefined) {
      userFields.push('apellidos = ?');
      userValues.push(apellidos);
    }
    if (activo !== undefined) {
      userFields.push('activo = ?');
      userValues.push(activo);
    }
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      userFields.push('password_hash = ?');
      userValues.push(hashed);
    }

    if (userFields.length > 0) {
      userValues.push(usuario_id);
      const userSql = `UPDATE usuarios SET ${userFields.join(', ')} WHERE usuario_id = ?`;
      await db.query(userSql, userValues);
    }

    const [[estudiante]] = await db.query(
      'SELECT estudiante_id FROM estudiantes WHERE usuario_id = ?',
      [usuario_id]
    );

    if (estudiante) {
      const estFields = [];
      const estValues = [];

      if (mencion_id !== undefined) {
        estFields.push('mencion_id = ?');
        estValues.push(mencion_id);
      }
      if (estado_academico !== undefined) {
        estFields.push('estado_academico = ?');
        estValues.push(estado_academico);
      }

      if (estFields.length > 0) {
        estValues.push(estudiante.estudiante_id);
        const sqlEst = `UPDATE estudiantes SET ${estFields.join(', ')} WHERE estudiante_id = ?`;
        await db.query(sqlEst, estValues);
      }
    }

    res.json({ message: 'Estudiante actualizado correctamente' });
  } catch (error) {
    console.error('Error al editar estudiante:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
