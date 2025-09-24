import React, { useState, useEffect } from 'react';
import axios from '../../services/axios';
import "../css/CrearEstudiante.css";

export default function CrearEstudiante() {
  const [dni, setDni] = useState('');
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [mencionId, setMencionId] = useState('');
  const [menciones, setMenciones] = useState([]);

  useEffect(() => {
    const fetchMenciones = async () => {
      try {
        const res = await axios.get('http://localhost:3001/api/admin/crear-estudiante/menciones');
        setMenciones(res.data);
      } catch (error) {
        console.error('Error al cargar menciones:', error);
        alert('No se pudo cargar la lista de menciones');
      }
    };
    fetchMenciones();
  }, []);

  const handleDniChange = (e) => {
    const valor = e.target.value;
    if (/^\d{0,8}$/.test(valor)) {
      setDni(valor);
    }
  };

  const handleNombresChange = (e) => {
    const valor = e.target.value;
    if (/^[a-zA-ZñÑáéíóúÁÉÍÓÚ\s]*$/.test(valor)) {
      setNombres(valor);
    }
  };

  const handleApellidosChange = (e) => {
    const valor = e.target.value;
    if (/^[a-zA-ZñÑáéíóúÁÉÍÓÚ\s]*$/.test(valor)) {
      setApellidos(valor);
    }
  };

  const crearEstudiante = async () => {
    if (dni.length !== 8) {
      alert('El DNI debe tener exactamente 8 dígitos');
      return;
    }
    if (!nombres.trim() || !apellidos.trim()) {
      alert('Por favor ingresa nombres y apellidos válidos');
      return;
    }
    if (!mencionId) {
      alert('Por favor selecciona una mención');
      return;
    }

    try {
     await axios.post('http://localhost:3001/api/admin/crear-estudiante', {
        dni,
        nombres,
        apellidos,
        mencion_id: mencionId,
      });
      alert('Estudiante creado correctamente');
      setDni('');
      setNombres('');
      setApellidos('');
      setMencionId('');
    } catch (err) {
      console.error('Error al crear estudiante:', err);
      alert('Error al crear estudiante');
    }
  };

  return (
    <div className="form-box">
      <h3>Registrar Estudiante</h3>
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
      <select value={mencionId} onChange={e => setMencionId(e.target.value)}>
        <option value="">Seleccione una mención</option>
        {menciones.map(m => (
          <option key={m.mencion_id} value={m.mencion_id}>
            {m.nombre} ({m.tipo})
          </option>
        ))}
      </select>
      <button onClick={crearEstudiante}>Guardar</button>
    </div>
  );
}
