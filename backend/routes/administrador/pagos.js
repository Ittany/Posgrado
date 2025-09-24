const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const auth = require('../../middlewares/auth');

// ✅ Obtener lista de estudiantes
router.get('/estudiantes', auth, async (req, res) => {
  console.log("Usuario autenticado:", req.user); // 👈 agrega este log
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  try {
    const sql = `
      SELECT DISTINCT u.usuario_id, u.nombres, u.apellidos, u.dni
      FROM usuarios u
      INNER JOIN estudiantes e ON u.usuario_id = e.usuario_id
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Error obteniendo estudiantes:', error);
    res.status(500).json({ error: 'Error obteniendo estudiantes' });
  }
});

// ✅ Obtener matrículas y pagos del estudiante
router.get('/matriculas/:usuario_id',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { usuario_id } = req.params;
  try {
    const sql = `
      SELECT 
        m.matricula_id,
        c.nombre AS curso,
        s.anio,
        s.periodo,
        p.pago_id,
        p.monto,
        p.fecha_pago,
        p.estado,
        p.voucher,
        p.comentarios
      FROM estudiantes e
      JOIN matriculas m ON e.estudiante_id = m.estudiante_id
      JOIN curso_semestre cs ON m.curso_semestre_id = cs.curso_semestre_id
      JOIN cursos c ON cs.curso_id = c.curso_id
      JOIN semestres s ON cs.semestre_id = s.semestre_id
      LEFT JOIN pagos p ON m.matricula_id = p.matricula_id
      WHERE e.usuario_id = ?
      ORDER BY s.anio DESC, s.periodo DESC
    `;
    const [rows] = await db.query(sql, [usuario_id]);

    const result = rows.map(r => ({
      matricula_id: r.matricula_id,
      curso: r.curso,
      anio: r.anio,
      periodo: r.periodo,
      pago: r.pago_id ? {
        pago_id: r.pago_id,
        monto: r.monto,
        fecha_pago: r.fecha_pago,
        estado: r.estado,
        voucher: r.voucher,
        comentarios: r.comentarios
      } : null
    }));

    res.json(result);
  } catch (error) {
    console.error('❌ Error al obtener matrículas:', error);
    res.status(500).json({ error: 'Error al obtener matrículas' });
  }
});

// ✅ Registrar nuevo pago
router.post('/pago',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { matricula_id, monto, fecha_pago, estado, voucher, comentarios } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO pagos (matricula_id, monto, fecha_pago, estado, voucher, comentarios) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [matricula_id, monto, fecha_pago, estado, voucher, comentarios]
    );
    res.json({ mensaje: 'Pago registrado', pago_id: result.insertId });
  } catch (err) {
    console.error('Error al registrar pago:', err);
    res.status(500).json({ error: 'Error al registrar pago' });
  }
});

// ✅ Actualizar pago existente
router.put('/pago/:pago_id',auth, async (req, res) => {
    if (req.user.rol !== 'administrador') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { pago_id } = req.params;
  const { monto, fecha_pago, estado, voucher, comentarios } = req.body;

  try {
    // Obtener estado anterior
    const [[prev]] = await db.query(`SELECT estado FROM pagos WHERE pago_id = ?`, [pago_id]);

    let nuevaFecha = fecha_pago;

    // Si pasa de "pago pendiente" a "pago enviado", se registra la fecha actual
    if (prev.estado === 'pago pendiente' && estado === 'pago enviado') {
      nuevaFecha = new Date(); // se guarda la fecha actual como fecha de pago
    }

    await db.query(
      `UPDATE pagos SET monto = ?, fecha_pago = ?, estado = ?, voucher = ?, comentarios = ? WHERE pago_id = ?`,
      [monto, nuevaFecha, estado, voucher, comentarios, pago_id]
    );

    res.json({ mensaje: 'Pago actualizado' });
  } catch (err) {
    console.error('Error al actualizar pago:', err);
    res.status(500).json({ error: 'Error al actualizar pago' });
  }
});

module.exports = router;
