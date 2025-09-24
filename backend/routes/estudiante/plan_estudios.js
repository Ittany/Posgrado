const express = require('express');
const router = express.Router();
const pool = require('../../config/db');
const auth = require('../../middlewares/auth');
// Planes estructurados por mención
const planes = {
  1: {
    nombre: 'MAESTRÍA EN CONTABILIDAD, MENCIÓN AUDITORÍA INTEGRAL',
    ciclos: [
        {
        nombre: 'PRIMER SEMESTRE',
        asignaturas: [
            { nro: 1, cod: '011D', asignatura: 'Doctrina y Filosofía de la Contabilidad', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 2, cod: '012D', asignatura: 'Estadística Aplicada', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 3, cod: '013D', asignatura: 'Control Interno y Gestión de Riesgos', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '014D', asignatura: 'Metodología de la Investigación Científica', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'SEGUNDO SEMESTRE',
        asignaturas: [
            { nro: 1, cod: '021D', asignatura: 'Auditoría Tributaria', ht: 2, hp: 2, th: 4, c: 3, requisito: '013D' },
            { nro: 2, cod: '022D', asignatura: 'Auditoría Financiera en base a NIIF', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 3, cod: '023D', asignatura: 'Didáctica Universitaria', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '024D', asignatura: 'Seminario de Investigación Temática', ht: 2, hp: 2, th: 4, c: 3, requisito: '014D' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'TERCER SEMESTRE',
        asignaturas: [
            { nro: 1, cod: '031D', asignatura: 'Auditoría Financiera Global', ht: 2, hp: 2, th: 4, c: 3, requisito: '011D' },
            { nro: 2, cod: '032D', asignatura: 'Auditoría de Aplicaciones Informáticas', ht: 2, hp: 2, th: 4, c: 3, requisito: '022D' },
            { nro: 3, cod: '033D', asignatura: 'Auditoría Tributaria Empresarial', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '034D', asignatura: 'Seminario de Investigación Aplicada I', ht: 2, hp: 2, th: 4, c: 3, requisito: '024D' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'CUARTO SEMESTRE',
        asignaturas: [
            { nro: 1, cod: '041D', asignatura: 'Auditoría Financiera (casuística)', ht: 2, hp: 2, th: 4, c: 3, requisito: '031D' },
            { nro: 2, cod: '042D', asignatura: 'Auditoría Tributaria Global', ht: 2, hp: 2, th: 4, c: 3, requisito: '032D' },
            { nro: 3, cod: '043D', asignatura: 'Auditoría Forense', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '044D', asignatura: 'Seminario de Investigación Aplicada II', ht: 2, hp: 2, th: 4, c: 3, requisito: '033D' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        }
    ]
    },
    2: {
    nombre: 'MAESTRÍA EN CONTABILIDAD, MENCIÓN EN GESTIÓN Y CONTROL GUBERNAMENTAL',
    ciclos: [
        {
        nombre: 'PRIMER CICLO',
        asignaturas: [
            { nro: 1, cod: '011B', asignatura: 'Doctrina y Filosofía de la Contabilidad', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 2, cod: '012B', asignatura: 'Control interno y Gestión de Riesgos', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 3, cod: '013B', asignatura: 'Estadística Aplicada', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '014B', asignatura: 'Metodología de la Investigación Científica', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'SEGUNDO CICLO',
        asignaturas: [
            { nro: 1, cod: '021B', asignatura: 'Sistema integrado de contabilidad gubernamental', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 2, cod: '022B', asignatura: 'Contabilidad y presupuesto gubernamental', ht: 2, hp: 2, th: 4, c: 3, requisito: '012B' },
            { nro: 3, cod: '023B', asignatura: 'Didáctica Universitaria', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '024B', asignatura: 'Seminario de Investigación Temática', ht: 2, hp: 2, th: 4, c: 3, requisito: '014B' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'TERCER CICLO',
        asignaturas: [
            { nro: 1, cod: '031B', asignatura: 'Auditoría operativa y financiera', ht: 2, hp: 2, th: 4, c: 3, requisito: '021B' },
            { nro: 2, cod: '032B', asignatura: 'Responsabilidad administrativa, civil y penal derivada del control gubernamental', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 3, cod: '033B', asignatura: 'Gestión Pública por Resultados', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '034B', asignatura: 'Seminario de Investigación Aplicada I', ht: 2, hp: 2, th: 4, c: 3, requisito: '024B' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'CUARTO CICLO',
        asignaturas: [
            { nro: 1, cod: '041B', asignatura: 'Auditoría Gubernamental', ht: 2, hp: 2, th: 4, c: 3, requisito: '032B' },
            { nro: 2, cod: '042B', asignatura: 'Auditoría Ambiental', ht: 2, hp: 2, th: 4, c: 3, requisito: '032B' },
            { nro: 3, cod: '043B', asignatura: 'Evaluación de Políticas Públicas Anticorrupción', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '044B', asignatura: 'Seminario de Investigación Aplicada II', ht: 2, hp: 2, th: 4, c: 3, requisito: '034B' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        }
    ]
    },
    3: {
    nombre: 'MAESTRÍA EN CONTABILIDAD, MENCIÓN POLÍTICA Y GESTIÓN TRIBUTARIA',
    ciclos: [
        {
        nombre: 'PRIMER CICLO',
        asignaturas: [
            { nro: 1, cod: '011R', asignatura: 'Doctrina y Filosofía de la Contabilidad', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 2, cod: '012R', asignatura: 'Estadística Aplicada', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 3, cod: '013R', asignatura: 'Derecho Financiero y Tributario', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '014R', asignatura: 'Metodología de la Investigación Científica', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'SEGUNDO CICLO',
        asignaturas: [
            { nro: 1, cod: '021R', asignatura: 'Normas Contables y su Incidencia Tributaria', ht: 2, hp: 2, th: 4, c: 3, requisito: '014R' },
            { nro: 2, cod: '022R', asignatura: 'Imposición directa: doctrina y aplicación', ht: 2, hp: 2, th: 4, c: 3, requisito: '014R' },
            { nro: 3, cod: '023R', asignatura: 'Didáctica Universitaria', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '024R', asignatura: 'Seminario de Investigación Temática', ht: 2, hp: 2, th: 4, c: 3, requisito: '014R' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'TERCER CICLO',
        asignaturas: [
            { nro: 1, cod: '031R', asignatura: 'Imposición indirecta: doctrina y aplicación', ht: 2, hp: 2, th: 4, c: 3, requisito: '021R' },
            { nro: 2, cod: '032R', asignatura: 'Análisis Económico y Financiero de los Tributos', ht: 2, hp: 2, th: 4, c: 3, requisito: '021R' },
            { nro: 3, cod: '033R', asignatura: 'Auditoría Tributaria', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '034R', asignatura: 'Seminario de Investigación Aplicada I', ht: 2, hp: 2, th: 4, c: 3, requisito: '024R' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        },
        {
        nombre: 'CUARTO CICLO',
        asignaturas: [
            { nro: 1, cod: '041R', asignatura: 'Tributación Regional y Municipal', ht: 2, hp: 2, th: 4, c: 3, requisito: '022R' },
            { nro: 2, cod: '042R', asignatura: 'Política y Reforma Fiscal', ht: 2, hp: 2, th: 4, c: 3, requisito: '033R' },
            { nro: 3, cod: '043R', asignatura: 'Fiscalización Electrónica', ht: 2, hp: 2, th: 4, c: 3, requisito: 'Ninguno' },
            { nro: 4, cod: '044R', asignatura: 'Seminario de Investigación Aplicada II', ht: 2, hp: 2, th: 4, c: 3, requisito: '034R' }
        ],
        total: { ht: 8, hp: 8, th: 16, c: 12 }
        }
    ]
    },
};

router.get('/:usuario_id',auth,  async (req, res) => {
  if (req.user.rol !== 'estudiante') {
    return res.status(403).json({ msg: 'Acceso no autorizado' });
  }
  const { usuario_id } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT e.mencion_id FROM estudiantes e WHERE e.usuario_id = ?`,
      [usuario_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const mencion_id = rows[0].mencion_id;
    const plan = planes[mencion_id];

    if (!plan) {
      return res.status(404).json({ error: 'Plan no disponible para esta mención.' });
    }

    res.json(plan);
  } catch (error) {
    console.error('Error obteniendo plan de estudios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
