import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import '../css/Login.css';


export default function Login() {
  
  const [dni, setDni] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // Validación de DNI (8 dígitos)
    const dniRegex = /^[0-9]{8}$/;
    if (!dniRegex.test(dni)) {
      return Swal.fire({
        title: 'DNI inválido',
        text: 'Debe tener 8 dígitos.',
        icon: 'warning',
        confirmButtonColor: '#FFA500',
      });
    }

    try {
      const { token, rol, nombres, apellidos, usuario_id } = await login(dni, password);

      localStorage.setItem('token', token);
      localStorage.setItem('rol', rol);
      localStorage.setItem('usuario_id', usuario_id);
      localStorage.setItem('nombres', `${nombres} ${apellidos}`);
      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify({ usuario_id, rol, nombres, apellidos }));

      Swal.fire({
        title: '¡Bienvenido!',
        text: `${nombres} ${apellidos} (${rol})`,
        icon: 'success',
        confirmButtonColor: '#3163FE',
      }).then(() => {
        if (rol === 'administrador') {
          navigate('/admin');
        } else {
          navigate('/estudiante');
        }
      });
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.msg || 'No se pudo iniciar sesión',
        icon: 'error',
        confirmButtonColor: '#d33',
      });
    }
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <img src="/images/logo.png" alt="Logo UNCP" className="logo-img" />
        <h4 className="login-title">Iniciar Sesión</h4>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="dni">DNI</label>
            <input
              id="dni"
              type="text"
              className="form-control"
              value={dni}
              onChange={(e) => {
                const input = e.target.value.replace(/\D/g, '');
                if (input.length <= 8) setDni(input);
              }}
              inputMode="numeric"
              maxLength={8}
              pattern="\d{8}"
              required
              placeholder="DNI de 8 dígitos"
              title="Debe contener exactamente 8 números"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="input-password">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <img
                src={showPassword ? '/svg/ojo_abierto.svg' : '/svg/ojo_cerrado.svg'}
                alt="Ver"
                className="eye-icon"
                onClick={() => setShowPassword(!showPassword)}
              />
            </div>
          </div>
          <button type="submit" className="btn-login">
            Iniciar Sesión
          </button>
        </form>
      </div>
    </div>
  );
}
