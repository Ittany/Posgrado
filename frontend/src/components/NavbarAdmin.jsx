// frontend/src/components/NavbarAdmin.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../css/NavbarAdmin.css';

export default function NavbarAdmin() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="navbar-admin">
      <div className="navbar-logo">
        <img src="/images/logo.png" alt="Logo UNCP" />
        <span>POSGRADO - ADMIN</span>
      </div>

      <ul className="navbar-links">
        <li><Link to="/admin">Inicio</Link></li>
        <li><Link to="/admin/usuarios">Usuarios</Link></li>
        <li><Link to="/admin/cursos">Cursos</Link></li>
        <li><Link to="/admin/matriculas">Matrículas</Link></li>
        <li><Link to="/admin/notas">Notas</Link></li>
        <li><Link to="/admin/pagos">Pagos</Link></li>
        <li><Link to="/admin/encuestas">Encuestas</Link></li>
        <li><Link to="/admin/respuestas">Respuestas</Link></li>
        <li><button onClick={handleLogout} className="btn-logout">Cerrar sesión</button></li>
      </ul>
    </nav>
  );
}
