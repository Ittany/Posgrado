const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');


// GET /api/estudiante/cursos-disponibles/:usuario_id/:anio/:periodo
router.get('/:usuario_id/:anio/:periodo', auth, async (req, res) => {
  const { usuario_id, anio, periodo } = req.params;

  try {
    // Obtener estudiante y su mención
    const [estudianteResult] = await db.query(
      'SELECT estudiante_id, mencion_id FROM estudiantes WHERE usuario_id = ?',
      [usuario_id]
    );

    if (!estudianteResult.length) {
      return res.status(404).json({ msg: 'Estudiante no encontrado' });
    }

    const { estudiante_id, mencion_id } = estudianteResult[0];

    // Obtener cursos disponibles según mención
    const [cursos] = await db.query(
      `SELECT cs.curso_semestre_id, c.codigo, c.nombre,
              cs.creditos,
              cs.requisito_codigo,
              cs.nombre_profesor,
              s.anio
      FROM curso_semestre cs
      JOIN cursos c ON c.curso_id = cs.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      WHERE s.anio = ? AND s.periodo = ?
        AND s.mencion_id = ?
        AND c.estado = 1
        AND cs.curso_semestre_id NOT IN (
          SELECT m.curso_semestre_id
          FROM matriculas m
          WHERE m.estudiante_id = ?
        )`,
      [anio, periodo, mencion_id, estudiante_id]
    );

    res.json(cursos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error al obtener cursos disponibles.' });
  }
});


module.exports = router;