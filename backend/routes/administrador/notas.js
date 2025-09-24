const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// 1. Obtener años únicos desde la tabla semestres
router.get('/anios-periodos',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const sql = `SELECT DISTINCT anio FROM semestres ORDER BY anio DESC`;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('❌ Error al obtener años:', error);
    res.status(500).json({ error: 'Error interno al obtener años' });
  }
});

// 2. Listar estudiantes filtrados por año, periodo y filtro opcional
router.get('/estudiantes', auth,async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const { anio, periodo, filtro } = req.query;

    if (!anio || !periodo) {
      return res.status(400).json({ error: 'Faltan parámetros requeridos' });
    }

    let sql = `
      SELECT DISTINCT 
        u.usuario_id, 
        u.nombres, 
        u.apellidos, 
        u.dni, 
        e.estudiante_id
      FROM usuarios u
      JOIN estudiantes e ON u.usuario_id = e.usuario_id
      JOIN matriculas m ON m.estudiante_id = e.estudiante_id
      JOIN curso_semestre cs ON cs.curso_semestre_id = m.curso_semestre_id
      JOIN semestres s ON s.semestre_id = cs.semestre_id
      WHERE s.anio = ? AND s.periodo = ? AND u.rol = 'estudiante' AND u.activo = 1
    `;

    const params = [parseInt(anio), parseInt(periodo)];

    if (filtro && filtro.trim() !== '') {
      sql += ` AND (u.dni LIKE ? OR u.apellidos LIKE ?)`;
      const f = `%${filtro.trim()}%`;
      params.push(f, f);
    }

    const [result] = await db.query(sql, params);
    res.json(result);
  } catch (error) {
    console.error('❌ Error al listar estudiantes:', error);
    res.status(500).json({ error: 'Error interno al listar estudiantes' });
  }
});

// 3. Obtener cursos con notas por estudiante, año y periodo
router.get('/:estudianteId',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { estudianteId } = req.params;
  const { anio, periodo } = req.query;

  if (!anio || !periodo) {
    return res.status(400).json({ error: 'Faltan parámetros requeridos' });
  }

  try {
    const sql = `
      SELECT 
        n.nota_id,
        m.matricula_id,
        c.codigo,
        c.nombre AS curso,
        cs.creditos,
        s.numero AS semestre,
        s.anio,
        s.periodo,
        n.nota1,
        n.nota2,
        n.nota3,
        n.promedio,
        n.estado_notas
      FROM notas n
      JOIN matriculas m ON n.matricula_id = m.matricula_id
      JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      WHERE m.estudiante_id = ? AND s.anio = ? AND s.periodo = ?
      ORDER BY s.numero, c.codigo
    `;

    const [cursos] = await db.query(sql, [estudianteId, parseInt(anio), parseInt(periodo)]);
    res.json(cursos);
  } catch (error) {
    console.error('❌ Error al obtener notas del estudiante:', error);
    res.status(500).json({ error: 'Error interno al obtener notas' });
  }
});

// 4. Actualizar una nota específica
router.put('/:notaId',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { notaId } = req.params;
  let { nota1, nota2, nota3 } = req.body;

  try {
    nota1 = nota1 === '' || isNaN(nota1) ? null : parseFloat(nota1);
    nota2 = nota2 === '' || isNaN(nota2) ? null : parseFloat(nota2);
    nota3 = nota3 === '' || isNaN(nota3) ? null : parseFloat(nota3);

    let promedio = null;
    let estado = 'no cursado';

    if (nota1 !== null || nota2 !== null || nota3 !== null) {
      estado = 'cursando';
    }

    if (nota1 !== null && nota2 !== null && nota3 !== null) {
      promedio = parseFloat(((nota1 + nota2 + nota3) / 3).toFixed(2));
      estado = promedio >= 11 ? 'aprobado' : 'desaprobado';
    }

    const sql = `
      UPDATE notas 
      SET nota1 = ?, nota2 = ?, nota3 = ?, promedio = ?, estado_notas = ?
      WHERE nota_id = ?
    `;
    await db.query(sql, [nota1, nota2, nota3, promedio, estado, notaId]);

    res.json({ mensaje: 'Notas actualizadas correctamente', promedio, estado });
  } catch (error) {
    console.error('❌ Error al actualizar notas:', error);
    res.status(500).json({ error: 'Error interno al actualizar notas' });
  }
});

module.exports = router;
