const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const pool = require('../config/db');

exports.login = async (req, res) => {
  
  const { dni, password } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE dni = ? AND activo = 1', [dni]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'DNI no encontrado o usuario inactivo.' });
    }

    const user = rows[0];

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Contraseña incorrecta.' });
    }

    const token = jwt.sign(
      { usuario_id: user.usuario_id, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({
      token,
      usuario: {
        usuario_id: user.usuario_id,
        nombres: user.nombres,
        apellidos: user.apellidos,
        rol: user.rol,
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};
