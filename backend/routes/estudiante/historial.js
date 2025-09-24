const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// GET /api/estudiante/historial/:usuario_id
router.get('/:usuario_id', auth, async (req, res) => {
  const { usuario_id } = req.params;

  try {
    // Verifica que sea un estudiante
    if (req.user.rol !== 'estudiante') {
      return res.status(403).json({ msg: 'Acceso no autorizado' });
    }

    // Obtener estudiante_id desde usuario_id
    const [estudianteRows] = await db.execute(
      'SELECT estudiante_id FROM estudiantes WHERE usuario_id = ?',
      [usuario_id]
    );

    if (!estudianteRows.length) {
      return res.status(404).json({ msg: 'Estudiante no encontrado' });
    }

    const estudiante_id = estudianteRows[0].estudiante_id;

    // Obtener historial de cursos del estudiante
    const [historial] = await db.execute(`
      SELECT 
        c.codigo,
        c.nombre,
        s.anio,
        s.periodo,
        COALESCE(n.estado_notas, 'pendiente') AS estado
      FROM matriculas m
      JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      LEFT JOIN notas n ON n.matricula_id = m.matricula_id
      WHERE m.estudiante_id = ?
      ORDER BY s.anio DESC, s.periodo DESC
    `, [estudiante_id]);

    res.json(historial);
  } catch (error) {
    console.error('Error al obtener el historial:', error);
    res.status(500).json({ msg: 'Error al obtener el historial académico.' });
  }
});

module.exports = router;
