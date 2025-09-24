import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import Swal from 'sweetalert2';
import NavbarAdmin from '../../components/NavbarAdmin';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const Cursos = () => {
  const [setMenciones] = useState([]);
  const [semestres, setSemestres] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [cursoSemestre, setCursoSemestre] = useState([]);
  const [semestreSeleccionado, setSemestreSeleccionado] = useState('');

  const [formData, setFormData] = useState({
    curso_id: '',
    semestre_id: ''
  });

  const [editando, setEditando] = useState({});

  useEffect(() => {
    axios.get('http://localhost:3001/api/admin/cursos/menciones').then(res => setMenciones(res.data));
    axios.get('http://localhost:3001/api/admin/cursos/semestres').then(res => setSemestres(res.data));
    axios.get('http://localhost:3001/api/admin/cursos/cursos').then(res => setCursos(res.data));
  }, []);

  useEffect(() => {
    if (semestreSeleccionado) {
      axios.get(`http://localhost:3001/api/admin/cursos/curso-semestre/${semestreSeleccionado}`)
        .then(res => setCursoSemestre(res.data))
        .catch(() => setCursoSemestre([]));
    }
  }, [semestreSeleccionado]);

  const handleAsignar = (e) => {
    e.preventDefault();
    axios.post('http://localhost:3001/api/admin/cursos/curso-semestre', formData)
      .then(() => {
        Swal.fire('Éxito', 'Curso asignado correctamente', 'success');
        setFormData({ curso_id: '', semestre_id: '' });
        setSemestreSeleccionado(formData.semestre_id);
      })
      .catch(() => {
        Swal.fire('Error', 'No se pudo asignar el curso', 'error');
      });
  };

  const handleEditar = (id, campo, valor) => {
    setEditando(prev => ({
      ...prev,
      [id]: { ...prev[id], [campo]: valor }
    }));
  };

  const guardarEdicion = (id) => {
    axios.put(`http://localhost:3001/api/admin/cursos/curso-semestre/${id}`, editando[id])
      .then(() => {
        Swal.fire('Actualizado', 'Los datos del curso fueron actualizados', 'success');
        setEditando(prev => {
          const actualizado = { ...prev };
          delete actualizado[id];
          return actualizado;
        });
        setSemestreSeleccionado(semestreSeleccionado); // Refrescar
      });
  };

  return (
    <div>
      <NavbarAdmin />
      <div className="container mt-4">
        <h2>Asignar Curso a Semestre</h2>

        <form onSubmit={handleAsignar} className="card p-4 mb-4 shadow-sm">
          <div className="mb-3">
            <label className="form-label">Curso</label>
            <select
              className="form-select"
              name="curso_id"
              value={formData.curso_id}
              onChange={(e) => setFormData({ ...formData, curso_id: e.target.value })}
              required
            >
              <option value="">-- Seleccionar Curso --</option>
              {cursos.map(c => (
                <option key={c.curso_id} value={c.curso_id}>
                  {c.codigo} - {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Semestre</label>
            <select
              className="form-select"
              name="semestre_id"
              value={formData.semestre_id}
              onChange={(e) => {
                setFormData({ ...formData, semestre_id: e.target.value });
                setSemestreSeleccionado(e.target.value);
              }}
              required
            >
              <option value="">-- Seleccionar Semestre --</option>
              {semestres.map(s => (
                <option key={s.semestre_id} value={s.semestre_id}>
                  {s.mencion_nombre} - Semestre {s.numero} - {s.anio} (Periodo {s.periodo})
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-100">Asignar</button>
        </form>

        {cursoSemestre.length > 0 && (
          <div>
            <h5>Asignaturas del semestre seleccionado</h5>
            <table className="table table-bordered">
              <thead className="table-secondary">
                <tr>
                  <th>Mención</th>
                  <th>Semestre</th>
                  <th>Año</th>
                  <th>Periodo</th>
                  <th>N°</th>
                  <th>COD</th>
                  <th>Asignatura</th>
                  <th>HT</th>
                  <th>HP</th>
                  <th>TH</th>
                  <th>C</th>
                  <th>Requisito</th>
                  <th>Docente</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cursoSemestre.map((cs, index) => {
                  const semestre = semestres.find(s => s.semestre_id === cs.semestre_id);
                  return (
                    <tr key={cs.curso_semestre_id}>
                      <td>{semestre?.mencion_nombre}</td>
                      <td>{semestre?.numero}</td>
                      <td>{semestre?.anio}</td>
                      <td>{semestre?.periodo}</td>
                      <td>{index + 1}</td>
                      <td>{cs.codigo}</td>
                      <td>{cs.nombre_curso}</td>
                      {['ht', 'hp', 'th', 'creditos', 'requisito_codigo', 'nombre_profesor'].map(campo => (
                        <td key={campo}>
                          <input
                            className="form-control form-control-sm"
                            value={editando[cs.curso_semestre_id]?.[campo] ?? cs[campo] ?? ''}
                            onChange={(e) => handleEditar(cs.curso_semestre_id, campo, e.target.value)}
                          />
                        </td>
                      ))}
                      <td>
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => guardarEdicion(cs.curso_semestre_id)}
                        >
                          Guardar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cursos;
