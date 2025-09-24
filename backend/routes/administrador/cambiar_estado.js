const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');


router.put('/:id', auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { id } = req.params;
  const { activo } = req.body;

  try {
    await db.query(
      `UPDATE usuarios SET activo = ? WHERE usuario_id = ?`,
      [activo, id]
    );
    res.json({ message: 'Estado actualizado' });
  } catch (err) {
    console.error('Error al actualizar estado:', err);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;