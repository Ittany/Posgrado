const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const ExcelJS = require('exceljs');
const auth = require('../../middlewares/auth');

router.get('/respuestas/descargar',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { curso, anio, periodo } = req.query;

  if (!curso || !anio || !periodo) {
    return res.status(400).json({ error: 'Faltan parámetros: curso, anio o periodo' });
  }

  try {
    // Buscar ID del curso y semestre
    const [[cursoInfo]] = await db.query(`
      SELECT cs.curso_semestre_id, c.nombre AS curso, s.anio, s.periodo, u.nombres AS docente
      FROM curso_semestre cs
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      LEFT JOIN usuarios u ON cs.docente_id = u.usuario_id
      WHERE c.nombre = ? AND s.anio = ? AND s.periodo = ?
    `, [curso, anio, periodo]);

    if (!cursoInfo) {
      return res.status(404).json({ error: 'Curso no encontrado para el semestre indicado' });
    }

    const curso_semestre_id = cursoInfo.curso_semestre_id;

    // Buscar encuestas finalizadas asociadas a ese curso
    const [encuestas] = await db.query(`
      SELECT e.encuesta_id, u.nombres, u.apellidos, u.dni
      FROM encuestas e
      JOIN matriculas m ON e.matricula_id = m.matricula_id
      JOIN estudiantes est ON m.estudiante_id = est.estudiante_id
      JOIN usuarios u ON est.usuario_id = u.usuario_id
      WHERE e.estado = 'finalizado' AND m.curso_semestre_id = ?
    `, [curso_semestre_id]);

    if (encuestas.length === 0) {
      return res.status(404).json({ error: 'No hay encuestas finalizadas para este curso' });
    }

    // Preparar archivo Excel
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Respuestas');

    sheet.columns = [
      { header: 'Estudiante', key: 'estudiante', width: 30 },
      { header: 'DNI', key: 'dni', width: 15 },
      { header: 'Docente', key: 'docente', width: 30 },
      { header: 'Pregunta Nº', key: 'numero', width: 12 },
      { header: 'Pregunta', key: 'pregunta', width: 60 },
      { header: 'Respuesta', key: 'respuesta', width: 20 }
    ];

    for (const enc of encuestas) {
      const [respuestas] = await db.query(`
        SELECT p.pregunta_numero, p.texto, r.valor
        FROM preguntas_encuesta p
        LEFT JOIN respuestas_encuesta r ON p.encuesta_id = r.encuesta_id AND p.pregunta_numero = r.pregunta_numero
        WHERE p.encuesta_id = ?
        ORDER BY p.pregunta_numero
      `, [enc.encuesta_id]);

      respuestas.forEach(r => {
        sheet.addRow({
          estudiante: `${enc.nombres} ${enc.apellidos}`,
          dni: enc.dni,
          docente: cursoInfo.docente || 'No registrado',
          numero: r.pregunta_numero,
          pregunta: r.texto,
          respuesta: r.valor ?? '-'
        });
      });
    }

    // Enviar archivo
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="Respuestas_${curso}_${anio}_${periodo}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Error generando Excel:', error);
    res.status(500).json({ error: 'Error generando Excel' });
  }
});

module.exports = router;
