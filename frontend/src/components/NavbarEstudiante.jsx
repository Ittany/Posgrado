import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../css/NavbarEstudiante.css';

export default function NavbarEstudiante() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="navbar-admin">
      <div className="navbar-logo">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src="/images/logo.png" alt="Logo UNCP" />
          <span>
            POSGRADO - ESTUDIANTE
          </span>
        </div>

        <div
          className={`navbar-toggle ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>

      <ul className={`navbar-links ${menuOpen ? 'active' : ''}`}>
        <li><Link to="/estudiante" onClick={() => setMenuOpen(false)}>Inicio</Link></li>
        <li><Link to="/estudiante/matricula" onClick={() => setMenuOpen(false)}>Matricula</Link></li>
        <li><Link to="/estudiante/notas" onClick={() => setMenuOpen(false)}>Notas</Link></li>
        <li><Link to="/estudiante/pagos" onClick={() => setMenuOpen(false)}>Pagos</Link></li>
        <li><Link to="/estudiante/encuestas" onClick={() => setMenuOpen(false)}>Encuestas</Link></li>
        <li>
          <button onClick={handleLogout} className="btn-logout">Cerrar sesión</button>
        </li>
      </ul>
    </nav>
  );
}
