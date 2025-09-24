const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const bcrypt = require('bcrypt');
const auth = require('../../middlewares/auth');


router.put('/:id', auth, async (req, res) => {
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { id } = req.params;
  const { nombres, apellidos, contraseña } = req.body;

  try {
    let sql = `UPDATE usuarios SET nombres = ?, apellidos = ?`;
    const params = [nombres, apellidos];

    if (contraseña && contraseña.trim() !== '') {
      const hash = await bcrypt.hash(contraseña, 10);
      sql += `, contraseña = ?`;
      params.push(hash);
    }

    sql += ` WHERE usuario_id = ?`;
    params.push(id);

    await db.query(sql, params);
    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (err) {
    console.error('Error al actualizar usuario:', err);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
