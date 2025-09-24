// src/components/PrivateRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute = ({ rolRequerido }) => {
  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  if (!token || !usuario) return <Navigate to="/" />;

  if (rolRequerido && usuario.rol !== rolRequerido) {
    return <Navigate to="/" />;
  }

  return <Outlet />;
};

export default PrivateRoute;
