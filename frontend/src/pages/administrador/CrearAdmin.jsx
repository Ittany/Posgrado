import React, { useState } from 'react';
import axios from '../../services/axios';
import "../css/CrearAdmin.css";

export default function CrearAdmin() {
  const [dni, setDni] = useState('');
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');

  const handleDniChange = (e) => {
    const valor = e.target.value;
    // Permite solo números y máximo 8 dígitos
    if (/^\d{0,8}$/.test(valor)) {
      setDni(valor);
    }
  };

  const handleNombresChange = (e) => {
  const valor = e.target.value;
  // Permite letras, espacios, ñ y vocales con tilde
  if (/^[a-zA-ZñÑáéíóúÁÉÍÓÚ\s]*$/.test(valor)) {
    setNombres(valor);
  }
};

const handleApellidosChange = (e) => {
  const valor = e.target.value;
  // Permite letras, espacios, ñ y vocales con tilde
  if (/^[a-zA-ZñÑáéíóúÁÉÍÓÚ\s]*$/.test(valor)) {
    setApellidos(valor);
  }
};


  const crearAdministrador = async () => {
    if (dni.length !== 8) {
      alert('El DNI debe tener exactamente 8 dígitos');
      return;
    }
    if (!nombres.trim() || !apellidos.trim()) {
      alert('Por favor ingresa nombres y apellidos válidos');
      return;
    }

    try {
      await axios.post('http://localhost:3001/api/admin/crear-administrador', {
        dni, nombres, apellidos
      });
      alert('Administrador creado correctamente');
      setDni('');
      setNombres('');
      setApellidos('');
    } catch {
      alert('Error al crear administrador');
    }
  };

  return (
    <div className="form-box">
      <h3>Registrar Administrador</h3>
      <input
        value={dni}
        onChange={handleDniChange}
        placeholder="DNI (8 dígitos numéricos)"
        maxLength={8}
        inputMode="numeric"
      />
      <input
        value={nombres}
        onChange={handleNombresChange}
        placeholder="Nombres "
      />
      <input
        value={apellidos}
        onChange={handleApellidosChange}
        placeholder="Apellidos "
      />
      <button onClick={crearAdministrador}>Guardar</button>
    </div>
  );
}
