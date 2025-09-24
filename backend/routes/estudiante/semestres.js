const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

router.get('/:usuario_id', auth, async (req, res) => {
  if (req.user.rol !== 'estudiante') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }

  const { usuario_id } = req.params;

  try {
    const [rows] = await db.execute(`
      SELECT DISTINCT s.semestre_id, s.anio, s.periodo
      FROM curso_semestre cs
      INNER JOIN semestres s ON cs.semestre_id = s.semestre_id
      ORDER BY s.anio DESC, s.periodo DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error al obtener los semestres' });
  }
});

module.exports = router;
