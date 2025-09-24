import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import { FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import Swal from 'sweetalert2';
import "../css/ListaAdmin.css";

export default function ListaAdmin() {
  const [adminList, setAdminList] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [editedAdmin, setEditedAdmin] = useState({});
  const [errors, setErrors] = useState({});

  const fetchAdmins = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/admin/listar-administradores');
      setAdminList(res.data);
    } catch (err) {
      console.error('Error al obtener administradores:', err);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const eliminarAdmin = async (usuario_id) => {
    const confirm = await Swal.fire({
      title: '¿Eliminar administrador?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (confirm.isConfirmed) {
      try {
        await axios.delete(`http://localhost:3001/api/admin/eliminar-usuario/${usuario_id}`);
        fetchAdmins();
        Swal.fire('Eliminado', 'Administrador eliminado correctamente', 'success');
      } catch (err) {
        console.error(err);
        Swal.fire('Error', 'No se pudo eliminar', 'error');
      }
    }
  };

  const handleEditClick = (index) => {
    setEditIndex(index);
    setEditedAdmin({ ...adminList[index], contraseña: '' });
    setErrors({});
  };

  const toggleEstado = async (usuario_id, estadoActual) => {
    const nuevoEstado = estadoActual ? 0 : 1;
    try {
      await axios.put(`http://localhost:3001/api/admin/cambiar-estado/${usuario_id}`, {
        activo: nuevoEstado
      });
      fetchAdmins();
    } catch (err) {
      console.error('Error al cambiar estado:', err);
      Swal.fire('Error', 'No se pudo actualizar el estado', 'error');
    }
  };

  const handleCancelEdit = () => {
    setEditIndex(null);
    setEditedAdmin({});
    setErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
    let error = '';

    if (name === "nombres" || name === "apellidos") {
      newValue = value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '');
      if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]*$/.test(newValue)) {
        error = 'Solo letras, tildes y espacios permitidos';
      } else if (newValue.trim() === '') {
        error = 'No insertaste ningún valor';
      }
    }

    if (name === "contraseña") {
      newValue = value;
      if (value && value.length < 8) {
        error = 'La contraseña debe tener al menos 8 caracteres';
      }
    }

    setEditedAdmin({ ...editedAdmin, [name]: newValue });
    setErrors({ ...errors, [name]: error });
  };

  const guardarCambios = async () => {
    const { nombres, apellidos, contraseña } = editedAdmin;

    const newErrors = {};
    if (!nombres || !/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(nombres)) {
      newErrors.nombres = 'Nombres solo debe contener letras, tildes y espacios';
    }
    if (!apellidos || !/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(apellidos)) {
      newErrors.apellidos = 'Apellidos solo debe contener letras, tildes y espacios';
    }
    if (contraseña && contraseña.length < 8) {
      newErrors.contraseña = 'La contraseña debe tener al menos 8 caracteres';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      const confirm = await Swal.fire({
        title: '¿Guardar cambios?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Guardar',
        cancelButtonText: 'Cancelar',
      });

      if (!confirm.isConfirmed) return;

      await axios.put(`http://localhost:3001/api/admin/actualizar-usuario/${editedAdmin.usuario_id}`, editedAdmin);
      fetchAdmins();
      Swal.fire('Actualizado', 'Datos actualizados correctamente', 'success');
      setEditIndex(null);
      setEditedAdmin({});
      setErrors({});
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo actualizar', 'error');
    }
  };

  return (
    <div className="tabla-box">
      <h3>Lista de Administradores</h3>
      <table>
        <thead>
          <tr>
            <th>DNI</th>
            <th>Nombres</th>
            <th>Apellidos</th>
            <th>Contraseña</th>
            <th>Acciones</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {adminList.map((admin, index) => (
            <tr key={admin.usuario_id}>
              <td>{admin.dni}</td>
              <td>
                {editIndex === index ? (
                  <>
                    <input
                      name="nombres"
                      value={editedAdmin.nombres}
                      onChange={handleInputChange}
                      className={`editable-input ${errors.nombres ? 'input-error' : ''}`}
                    />
                    {errors.nombres && <small className="error-text">{errors.nombres}</small>}
                  </>
                ) : (
                  admin.nombres
                )}
              </td>
              <td>
                {editIndex === index ? (
                  <>
                    <input
                      name="apellidos"
                      value={editedAdmin.apellidos}
                      onChange={handleInputChange}
                      className={`editable-input ${errors.apellidos ? 'input-error' : ''}`}
                    />
                    {errors.apellidos && <small className="error-text">{errors.apellidos}</small>}
                  </>
                ) : (
                  admin.apellidos
                )}
              </td>
              <td>
                {editIndex === index ? (
                  <>
                    <input
                      name="contraseña"
                      type="password"
                      placeholder="Nueva contraseña"
                      value={editedAdmin.contraseña}
                      onChange={handleInputChange}
                      className={`editable-input ${errors.contraseña ? 'input-error' : ''}`}
                    />
                    {errors.contraseña && <small className="error-text">{errors.contraseña}</small>}
                  </>
                ) : (
                  '••••••••'
                )}
              </td>
              <td>
                <button
                  className={`estado-btn ${admin.activo ? 'activo' : 'inactivo'}`}
                  onClick={() => toggleEstado(admin.usuario_id, admin.activo)}
                >
                  {admin.activo ? 'Activo' : 'Inactivo'}
                </button>
              </td>
              <td>
                {editIndex === index ? (
                  <>
                    <button className="icon-btn save" onClick={guardarCambios}><FaSave /></button>
                    <button className="icon-btn cancel" onClick={handleCancelEdit}><FaTimes /></button>
                  </>
                ) : (
                  <>
                    <button className="icon-btn edit" onClick={() => handleEditClick(index)}><FaEdit /></button>
                    <button className="icon-btn delete" onClick={() => eliminarAdmin(admin.usuario_id)}><FaTrash /></button>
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
