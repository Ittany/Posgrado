import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import Swal from 'sweetalert2';
import { FaEdit, FaSave, FaTrash, FaTimes } from 'react-icons/fa';
import "../css/ListaEstudiante.css";

export default function ListaEstudiante() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [editData, setEditData] = useState({});
  const [busqueda, setBusqueda] = useState('');
  const [ setErrores] = useState({});

  const estados = ['activo', 'suspendido', 'egresado'];

  const fetchEstudiantes = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/admin/listar-estudiantes');
      setEstudiantes(res.data);
    } catch (err) {
      console.error('Error al obtener estudiantes:', err);
    }
  };

  useEffect(() => {
    fetchEstudiantes();
  }, []);

  const handleEditar = (index) => {
    setEditIndex(index);
    setEditData({ ...estudiantes[index], password: '' });
    setErrores({});
  };

  const handleCancelar = () => {
    setEditIndex(null);
    setEditData({});
    setErrores({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuardar = async () => {
    const { dni, nombres, apellidos, password } = editData;

    const erroresNuevos = {};
    if (!dni || dni.length < 8) erroresNuevos.dni = 'DNI inválido';
    if (!nombres) erroresNuevos.nombres = 'Requerido';
    if (!apellidos) erroresNuevos.apellidos = 'Requerido';
    if (password && password.length < 8) erroresNuevos.password = 'Mínimo 8 caracteres';

    setErrores(erroresNuevos);
    if (Object.keys(erroresNuevos).length > 0) return;

    try {
      await axios.put(`http://localhost:3001/api/admin/editar-estudiante/${editData.usuario_id}`, editData);
      Swal.fire('Actualizado', 'Estudiante actualizado correctamente', 'success');
      setEditIndex(null);
      fetchEstudiantes();
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo actualizar', 'error');
    }
  };

  const handleEliminar = async (id) => {
    const confirm = await Swal.fire({
      title: '¿Eliminar estudiante?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar'
    });
    if (confirm.isConfirmed) {
      try {
        await axios.delete(`http://localhost:3001/api/admin/eliminar-usuario/${id}`);
        fetchEstudiantes();
        Swal.fire('Eliminado', 'Estudiante eliminado', 'success');
      } catch (err) {
        console.error(err);
        Swal.fire('Error', 'No se pudo eliminar', 'error');
      }
    }
  };

  const toggleEstado = async (usuario_id, actual) => {
    try {
      await axios.put(`http://localhost:3001/api/admin/cambiar-estado/${usuario_id}`, {
        activo: actual ? 0 : 1
      });
      fetchEstudiantes();
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo cambiar estado', 'error');
    }
  };

  const estudiantesFiltrados = estudiantes.filter(est =>
    est.dni.includes(busqueda) || est.apellidos.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="tabla-box">
      <input
        type="text"
        placeholder="Primero ingresa el DNI o Apellido"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="busqueda-input"
      />
      <h3>Lista de Estudiantes</h3>
      <table>
        <thead>
          <tr>
            <th>DNI</th>
            <th>Nombres</th>
            <th>Apellidos</th>
            <th>Estado Académico</th>
            <th>Mención</th>
            <th>Contraseña</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {estudiantesFiltrados.map((est, i) => (
            <tr key={est.usuario_id}>
              <td>{editIndex === i ? (
                <input name="dni" value={editData.dni} onChange={handleChange} />
              ) : est.dni}</td>

              <td>{editIndex === i ? (
                <input name="nombres" value={editData.nombres} onChange={handleChange} />
              ) : est.nombres}</td>

              <td>{editIndex === i ? (
                <input name="apellidos" value={editData.apellidos} onChange={handleChange} />
              ) : est.apellidos}</td>

              <td>{editIndex === i ? (
                <select name="estado_academico" value={editData.estado_academico} onChange={handleChange}>
                  {estados.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              ) : est.estado_academico}</td>

              <td>{est.mencion_nombre}</td> {/* NUEVO */}

              <td>{editIndex === i ? (
                <input name="password" type="password" value={editData.password} onChange={handleChange} />
              ) : '••••••••'}</td>

              <td>
                <button
                  className={est.activo ? 'estado-activo' : 'estado-inactivo'}
                  onClick={() => toggleEstado(est.usuario_id, est.activo)}
                >
                  {est.activo ? 'Activo' : 'Inactivo'}
                </button>
              </td>
              <td>
                {editIndex === i ? (
                  <>
                    <button className="icon-btn save" onClick={handleGuardar}><FaSave /></button>
                    <button className="icon-btn cancel" onClick={handleCancelar}><FaTimes /></button>
                  </>
                ) : (
                  <>
                    <button className="icon-btn edit" onClick={() => handleEditar(i)}><FaEdit /></button>
                    <button className="icon-btn delete" onClick={() => handleEliminar(est.usuario_id)}><FaTrash /></button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}