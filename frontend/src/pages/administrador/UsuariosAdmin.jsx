import React, { useState } from 'react';
import NavbarAdmin from '../../components/NavbarAdmin';
import CrearAdmin from './CrearAdmin';
import CrearEstudiante from './CrearEstudiante';
import ListaAdmin from './ListaAdmin';
import ListaEstudiante from './ListaEstudiante';

import "../css/UsuariosAdmin.css";

export default function UsuariosAdmin() {
  const [activeTab, setActiveTab] = useState('crear-admin');

  const renderTab = () => {
    switch (activeTab) {
      case 'crear-admin': return <CrearAdmin />;
      case 'crear-estudiante': return <CrearEstudiante />;
      case 'lista-admin': return <ListaAdmin />;
      case 'lista-estudiante': return <ListaEstudiante />;
      default: return null;
    }
  };

  return (
    <>
      <NavbarAdmin />
      <div className="usuarios-admin-tabs">
        <div className="tab-bar">
          <button onClick={() => setActiveTab('crear-admin')} className={activeTab === 'crear-admin' ? 'active' : ''}><span>Crear Administrador</span></button>
          <button onClick={() => setActiveTab('crear-estudiante')} className={activeTab === 'crear-estudiante' ? 'active' : ''}><span>Crear Estudiante</span></button>
          <button onClick={() => setActiveTab('lista-admin')} className={activeTab === 'lista-admin' ? 'active' : ''}><span>Lista Admin</span></button>
          <button onClick={() => setActiveTab('lista-estudiante')} className={activeTab === 'lista-estudiante' ? 'active' : ''}><span>Lista Estudiantes</span></button>
        </div>
        <div className="tab-content">{renderTab()}</div>
      </div>
    </>
  );
}
