const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const bcrypt = require('bcrypt');
const auth = require('../../middlewares/auth');


// PUT /api/admin/editar-administrador/:id
router.put('/:id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const usuario_id = req.params.id;
  const { dni, nombres, apellidos, password, activo } = req.body;

  try {
    // Validar si se cambia la contraseña
    let updateFields = [];
    let values = [];

    if (dni) {
      updateFields.push('dni = ?');
      values.push(dni);
    }
    if (nombres) {
      updateFields.push('nombres = ?');
      values.push(nombres);
    }
    if (apellidos) {
      updateFields.push('apellidos = ?');
      values.push(apellidos);
    }
    if (activo !== undefined) {
      updateFields.push('activo = ?');
      values.push(activo);
    }

    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      updateFields.push('password_hash = ?');
      values.push(hashed);
    }

    values.push(usuario_id);

    const sql = `UPDATE usuarios SET ${updateFields.join(', ')} WHERE usuario_id = ?`;
    await db.query(sql, values);

    res.json({ message: 'Administrador actualizado correctamente' });
  } catch (error) {
    console.error('Error al editar administrador:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
