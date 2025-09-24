const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// DELETE /api/admin/eliminar-usuario/:id
router.delete('/:id',auth, async (req, res) => {
      if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const usuario_id = req.params.id;

  try {
    // Desactivar usuario (eliminación lógica)
    await db.query('UPDATE usuarios SET activo = false WHERE usuario_id = ?', [usuario_id]);

    // Ver si es estudiante para también manejarlo
    const [[estudiante]] = await db.query(
      'SELECT estudiante_id FROM estudiantes WHERE usuario_id = ?',
      [usuario_id]
    );

    if (estudiante) {
      // También podrías eliminar o desactivar registros relacionados si deseas
      // Ejemplo: eliminar matrícula, pagos, etc. (si deseas limpieza completa)
      // Aquí solo lo dejamos inactivo el usuario.
    }

    res.json({ message: 'Usuario eliminado correctamente (inactivado).' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
