import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import Swal from 'sweetalert2';
import NavbarAdmin from '../../components/NavbarAdmin';
import "../css/DashboardAdmin.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const DashboardAdmin = () => {
  const [nombres, setNombres] = useState(localStorage.getItem('nombres') || '');
  const [menciones, setMenciones] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [semestres, setSemestres] = useState([]);
  const [modalEditar, setModalEditar] = useState({ tipo: '', item: null });
  const [formulario, setFormulario] = useState({});

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('usuario'));
    if (storedUser?.nombres) setNombres(storedUser.nombres);
    obtenerDatos();
  }, []);

  const obtenerDatos = async () => {
    try {
      const [resM, resC, resS] = await Promise.all([
        axios.get('http://localhost:3001/api/admin/crear-mencion/listar'),
        axios.get('http://localhost:3001/api/admin/crear-curso/listar'),
        axios.get('http://localhost:3001/api/admin/crear-semestre/listar'),
      ]);
      setMenciones(resM.data);
      setCursos(resC.data);
      setSemestres(resS.data);
    } catch (error) {
      console.error("Error al obtener datos:", error);
    }
  };

  const abrirModalEditar = (tipo, item) => {
    setModalEditar({ tipo, item });
    setFormulario(item || {});
    const modal = new window.bootstrap.Modal(document.getElementById('modal-editar'));
    modal.show();
  };

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setFormulario({ ...formulario, [name]: value });
  };

  const guardarCambios = async () => {
  const { tipo, item } = modalEditar;

  // Validaciones
  const camposVacios = [];
  let campoEnfocar = '';

  if (tipo === 'mencion') {
    if (!formulario.nombre?.trim()) {
      camposVacios.push('Nombre');
      campoEnfocar ||= 'nombre';
    }
    if (!formulario.tipo) {
      camposVacios.push('Tipo');
      campoEnfocar ||= 'tipo';
    }
    if (!formulario.duracion_anios || isNaN(formulario.duracion_anios)) {
      camposVacios.push('Duración (años)');
      campoEnfocar ||= 'duracion_anios';
    }
  }

  if (tipo === 'curso') {
    if (!formulario.nombre?.trim()) {
      camposVacios.push('Nombre');
      campoEnfocar ||= 'nombre';
    }
    if (!formulario.codigo?.trim()) {
      camposVacios.push('Código');
      campoEnfocar ||= 'codigo';
    }
  }

  if (tipo === 'semestre') {
    if (!formulario.mencion_id) {
      camposVacios.push('Mención');
      campoEnfocar ||= 'mencion_id';
    }
    if (!formulario.numero) {
      camposVacios.push('N° Semestre');
      campoEnfocar ||= 'numero';
    }
    if (!formulario.periodo) {
      camposVacios.push('Periodo');
      campoEnfocar ||= 'periodo';
    }
    if (!formulario.anio || !/^\d{4}$/.test(formulario.anio)) {
      camposVacios.push('Año (4 cifras)');
      campoEnfocar ||= 'anio';
    }
  }

  // Si hay errores, alerta y enfocar campo
  if (camposVacios.length > 0) {
    await Swal.fire({
      icon: 'warning',
      title: 'Campos obligatorios',
      html: `Completa los siguientes campos:<br><strong>${camposVacios.join(', ')}</strong>`,
      confirmButtonColor: '#ffc107'
    });

    // Enfocar campo con error
    setTimeout(() => {
      const campo = document.querySelector(`[name="${campoEnfocar}"]`);
      if (campo) campo.focus();
    }, 100);

    return;
  }

  // Confirmar acción
  const confirmacion = await Swal.fire({
    title: item ? '¿Guardar cambios?' : '¿Crear nuevo registro?',
    text: item ? `Se actualizará el ${tipo}.` : `Se creará un nuevo ${tipo}.`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#198754',
    cancelButtonColor: '#6c757d'
  });

  if (!confirmacion.isConfirmed) return;

  try {
    let url = `http://localhost:3001/api/admin/crear-${tipo}`;
    let method = 'post';

    if (item) {
      const id = item.mencion_id || item.curso_id || item.semestre_id;
      url += `/editar/${id}`;
      method = 'put';
    } else {
      url += '/crear';
      method = 'post';
    }

    await axios({ method, url, data: formulario });

    document.getElementById('modal-editar-close').click();
    obtenerDatos();

    Swal.fire({
      icon: 'success',
      title: '¡Éxito!',
      text: `El ${tipo} fue ${item ? 'editado' : 'creado'} correctamente.`,
      confirmButtonColor: '#198754'
    });

  } catch (err) {
    console.error('Error al guardar:', err);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Ocurrió un problema al guardar los datos.',
      confirmButtonColor: '#dc3545'
    });
  }
};



  const renderFormulario = () => {
    const tipo = modalEditar.tipo;
    if (!tipo) return null;

    switch (tipo) {
      case 'mencion':
        return (
          <>
            <div className="mb-3">
              <label className="form-label">Nombre</label>
              <input type="text" className="form-control" name="nombre" value={formulario.nombre || ''} onChange={manejarCambio} />
            </div>
            <div className="mb-3">
              <label className="form-label">Tipo</label>
              <select
                className="form-control"
                name="tipo"
                value={formulario.tipo || ''}
                onChange={manejarCambio}
              >
                <option value="">Seleccione</option>
                <option value="Diplomado">Diplomado</option>
                <option value="Maestría">Maestría</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">Año</label>
              <input
                type="number"
                className="form-control"
                name="duracion_anios"
                value={formulario.duracion_anios || ''}
                onChange={manejarCambio}
                pattern="\d{4}"
                inputMode="numeric"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Estado</label>
              <select className="form-control" name="estado" value={formulario.estado ?? 1} onChange={manejarCambio}>
                <option value="1">Activo</option>
                <option value="0">Inactivo</option>
              </select>
            </div>
          </>
        );

      case 'curso':
        return (
          <>
            <div className="mb-3">
              <label className="form-label">Nombre</label>
              <input type="text" className="form-control" name="nombre" value={formulario.nombre || ''} onChange={manejarCambio} />
            </div>
            <div className="mb-3">
              <label className="form-label">Codigo</label>
              <input type="text" className="form-control" name="codigo" value={formulario.codigo || ''} onChange={manejarCambio} />
            </div>
            <div className="mb-3">
              <label className="form-label">Estado</label>
              <select className="form-control" name="estado" value={formulario.estado || '1'} onChange={manejarCambio}>
                <option value="1">Activo</option>
                <option value="0">Inactivo</option>
              </select>
            </div>
          </>
        );

      case 'semestre':
        return (
          <>
            <div className="mb-3">
              <label className="form-label">Mención</label>
              <select className="form-control" name="mencion_id" value={formulario.mencion_id || ''} onChange={manejarCambio}>
                <option value="">Seleccione</option>
                {menciones.map(m => (
                  <option key={m.mencion_id} value={m.mencion_id}>{m.nombre}</option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">N° Semestre</label>
              <input type="number" className="form-control" name="numero" value={formulario.numero || ''} onChange={manejarCambio} />
            </div>
           <div className="mb-3">
                <label className="form-label">Periodo</label>
                <select
                  className="form-control"
                  name="periodo"
                  value={formulario.periodo ?? ''}
                  onChange={manejarCambio}
                >
                  <option value="">Seleccione</option>
                  <option value={1}>I</option>
                  <option value={2}>II</option>
                </select>
              </div>
            <div className="mb-3">
            <label className="form-label">Año</label>
            <input
              type="text"
              className="form-control"
              name="anio"
              value={formulario.anio || ''}
              onChange={(e) => {
                const valor = e.target.value;
                // Solo permitir hasta 4 dígitos numéricos
                if (/^\d{0,4}$/.test(valor)) {
                  setFormulario({ ...formulario, anio: valor });
                }
              }}
              maxLength={4}
              required
            />
          </div>
            <div className="mb-3">
              <label className="form-label">Estado</label>
              <select className="form-control" name="estado" value={formulario.estado || 'activo'} onChange={manejarCambio}>
                <option value="activo">Activo</option>
                <option value="finalizado">Finalizado</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  const renderFilas = (items, tipo) => items.map(item => (
    <tr key={item[`${tipo}_id`]}>
      <td>{item.nombre}</td>
      {tipo === 'mencion' && <>
        <td>{item.tipo}</td>
        <td>{item.duracion_anios}</td>
        <td>{item.estado === 1 ? 'Activo' : 'Inactivo'}</td>
      </>}
      {tipo === 'curso' && <>
        <td>{item.codigo}</td>
        <td>{item.estado === 1 ? 'Activo' : 'Inactivo'}</td>
      </>}
      {tipo === 'semestre' && <>
        <td>{item.mencion_nombre || '—'}</td>
        <td>{item.numero}</td>
        <td>{item.periodo === 1 ? 'I' : 'II'}</td>
        <td>{item.anio}</td>
        <td>{item.estado === 'activo' ? 'Activo' : item.estado === 'finalizado' ? 'Finalizado' : item.estado}</td>
      </>}
      <td>
        <button className="btn btn-warning btn-sm" onClick={() => abrirModalEditar(tipo, item)}>Editar</button>
      </td>
    </tr>
  ));
  const eliminarSemestre = async (id) => {
  const confirmar = await Swal.fire({
    icon: 'warning',
    title: '¿Está seguro?',
    text: 'Esta acción eliminará el semestre.',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc3545'
  });

  if (confirmar.isConfirmed) {
    try {
      await axios.delete(`http://localhost:3001/api/admin/crear-semestre/eliminar/${id}`);
      Swal.fire('Eliminado', 'El semestre ha sido eliminado.', 'success');
      obtenerDatos();
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo eliminar el semestre.', 'error');
    }
  }
};


  return (
    <>
      <NavbarAdmin />
      <div className="container mt-4">
        <h1>Bienvenido Administrador</h1>
        <p className="text-muted">{nombres}</p>
        <hr />

        <h4>Menciones</h4>
        <table className="table table-bordered">
          <thead><tr><th>Nombre</th><th>Tipo</th><th>Duración (años)</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{renderFilas(menciones, 'mencion')}</tbody>
        </table>
        <button className="btn btn-primary mb-4" onClick={() => abrirModalEditar('mencion', null)}>Crear Mención</button>

        <h4>Cursos</h4>
        <table className="table table-bordered">
          <thead><tr><th>Nombre</th><th>Código</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{renderFilas(cursos, 'curso')}</tbody>
        </table>
        <button className="btn btn-primary mb-4" onClick={() => abrirModalEditar('curso', null)}>Crear Curso</button>

        <h4>Semestres</h4>
<table className="table table-bordered">
  <thead>
    <tr>
      <th>Mención</th>
      <th>Semestre</th>
      <th>Periodo</th>
      <th>Año</th>
      <th>Estado</th>
      <th>Acciones</th>
    </tr>
  </thead>
  <tbody>
    {semestres.map((item) => (
      <tr key={item.semestre_id}>
              <td>{item.mencion_nombre || '—'}</td>
              <td>{item.numero}</td>
              <td>{item.periodo === 1 ? 'I' : item.periodo === 2 ? 'II' : item.periodo}</td>
              <td>{item.anio}</td>
              <td>{item.estado === 'activo' ? 'Activo' : item.estado === 'finalizado' ? 'Finalizado' : item.estado}</td>
              <td>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => abrirModalEditar('semestre', item)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => eliminarSemestre(item.semestre_id)}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="btn btn-primary mb-4" onClick={() => abrirModalEditar('semestre', null)}>Crear Semestre</button>


        <div className="modal fade" id="modal-editar" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{modalEditar.item ? 'Editar' : 'Crear'} {modalEditar.tipo}</h5>
                <button type="button" id="modal-editar-close" className="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">{renderFormulario()}</div>
              <div className="modal-footer">
                <button className="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                <button className="btn btn-success" onClick={guardarCambios}>Guardar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardAdmin;
