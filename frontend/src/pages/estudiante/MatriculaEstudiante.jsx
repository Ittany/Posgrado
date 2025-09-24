import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import Swal from 'sweetalert2';
import { Form, Button, Spinner } from 'react-bootstrap';
import NavbarEstudiante from '../../components/NavbarEstudiante';

const MatriculaEstudiante = () => {
  const usuario_id = localStorage.getItem('usuario_id');
  const token = localStorage.getItem('token');

  const [semestres, setSemestres] = useState([]);
  const [anioSeleccionado, setAnioSeleccionado] = useState('');
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('');

  const [cursosDisponibles, setCursosDisponibles] = useState([]);
  const [cursosCarrito, setCursosCarrito] = useState([]);

  const [loadingCursos, setLoadingCursos] = useState(false);
  const [loadingCarrito, setLoadingCarrito] = useState(false);
  const [loadingMatricula, setLoadingMatricula] = useState(false);

  // Cargar semestres (años y periodos)
  useEffect(() => {
    if (!usuario_id) return;

    axios
      .get(`/api/estudiante/semestres/${usuario_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setSemestres(res.data))
      .catch(() => Swal.fire('Error', 'No se pudieron cargar los semestres.', 'error'));
  }, [usuario_id, token]);

  // Cargar cursos disponibles para año y periodo
  useEffect(() => {
    if (!usuario_id || !anioSeleccionado || !periodoSeleccionado) {
      setCursosDisponibles([]);
      return;
    }

    setLoadingCursos(true);
    axios.get(`/api/estudiante/cursos-disponibles/${usuario_id}/${anioSeleccionado}/${periodoSeleccionado}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setCursosDisponibles(res.data))
      .catch(() => Swal.fire('Error', 'No se pudieron cargar los cursos disponibles.', 'error'))
      .finally(() => setLoadingCursos(false));
  }, [usuario_id, anioSeleccionado, periodoSeleccionado, token]);

  // Cargar cursos en carrito para año y periodo
  useEffect(() => {
    if (!usuario_id || !anioSeleccionado || !periodoSeleccionado) {
      setCursosCarrito([]);
      return;
    }

    setLoadingCarrito(true);
    axios.get(`/api/estudiante/matricula/carrito/${usuario_id}/${anioSeleccionado}/${periodoSeleccionado}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setCursosCarrito(res.data))
      .catch(() => Swal.fire('Error', 'No se pudieron cargar los cursos en el carrito.', 'error'))
      .finally(() => setLoadingCarrito(false));
  }, [usuario_id, anioSeleccionado, periodoSeleccionado, token]);

  // Añadir curso al carrito con validación en backend
  const handleAgregarCarrito = async (curso) => {
    if (cursosCarrito.some(c => c.curso_semestre_id === curso.curso_semestre_id)) {
      Swal.fire('Atención', 'Este curso ya está en el carrito.', 'warning');
      return;
    }
    try {
      await axios.post('/api/estudiante/matricula/validar-curso', 
        { usuario_id, curso_semestre_id: curso.curso_semestre_id }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCursosCarrito([...cursosCarrito, curso]);
      Swal.fire('✅ Añadido', 'Curso añadido al carrito correctamente.', 'success');
    } catch (error) {
      Swal.fire('Error', error.response?.data?.msg || 'No se pudo añadir el curso.', 'error');
    }
  };

  // Matricular todos los cursos del carrito en backend
  const handleMatricular = async () => {
    if (cursosCarrito.length === 0) {
      return Swal.fire('Atención', 'No tienes cursos en el carrito para matricular.', 'warning');
    }

    setLoadingMatricula(true);
    try {
      const cursosSemestreIds = cursosCarrito.map(c => c.curso_semestre_id);

      const res = await axios.post('/api/estudiante/matricula/matricular', {
        usuario_id,
        anio: parseInt(anioSeleccionado),
        periodo: parseInt(periodoSeleccionado),
        cursos: cursosSemestreIds,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Swal.fire('✅ Matrícula exitosa', res.data.msg, 'success');

      // Limpiar carrito localmente
      setCursosCarrito([]);

      // Refrescar cursos disponibles y carrito
      const [cursosRes, carritoRes] = await Promise.all([
        axios.get(`/api/estudiante/cursos-disponibles/${usuario_id}/${anioSeleccionado}/${periodoSeleccionado}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`/api/estudiante/matricula/carrito/${usuario_id}/${anioSeleccionado}/${periodoSeleccionado}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setCursosDisponibles(cursosRes.data);
      setCursosCarrito(carritoRes.data);

    } catch (error) {
      Swal.fire('Error', error.response?.data?.msg || 'Error al matricular.', 'error');
    } finally {
      setLoadingMatricula(false);
    }
  };

  // Obtener años y periodos únicos
  const aniosDisponibles = [...new Set(semestres.map(s => s.anio))];
  const periodosDisponibles = [...new Set(semestres.filter(s => s.anio === parseInt(anioSeleccionado)).map(s => s.periodo))];

  return (
    <>
      <NavbarEstudiante />
      <div className="p-4">
        <h4>Matrícula de Cursos</h4>

        {/* Selección Año */}
        <Form.Group className="my-3">
          <Form.Label>Año</Form.Label>
          <Form.Select
            value={anioSeleccionado}
            onChange={e => {
              setAnioSeleccionado(e.target.value);
              setPeriodoSeleccionado('');
              setCursosDisponibles([]);
              setCursosCarrito([]);
            }}
          >
            <option value="">-- Selecciona --</option>
            {aniosDisponibles.map(anio => (
              <option key={anio} value={anio}>{anio}</option>
            ))}
          </Form.Select>
        </Form.Group>

        {/* Selección Periodo */}
        {anioSeleccionado && (
          <Form.Group className="mb-4">
            <Form.Label>Periodo</Form.Label>
            <Form.Select
              value={periodoSeleccionado}
              onChange={e => setPeriodoSeleccionado(e.target.value)}
            >
              <option value="">-- Selecciona --</option>
              {periodosDisponibles.map(p => (
                <option key={p} value={p}>{`Periodo ${p}`}</option>
              ))}
            </Form.Select>
          </Form.Group>
        )}

        {/* Cursos disponibles para agregar al carrito */}
        {loadingCursos && <Spinner animation="border" />}
        {!loadingCursos && cursosDisponibles.length > 0 && (
          <>
            <h5>Cursos disponibles para agregar al carrito</h5>
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Requisito</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {cursosDisponibles.map(curso => {
                  const enCarrito = cursosCarrito.some(c => c.curso_semestre_id === curso.curso_semestre_id);
                  return (
                    <tr key={curso.curso_semestre_id}>
                      <td>{curso.codigo}</td>
                      <td>{curso.nombre}</td>
                      <td>{curso.requisito_codigo || 'Ninguno'}</td>
                      <td>
                        <Button
                          size="sm"
                          onClick={() => handleAgregarCarrito(curso)}
                          disabled={enCarrito}
                          variant={enCarrito ? 'secondary' : 'primary'}
                        >
                          {enCarrito ? 'Añadido' : 'Añadir al carrito'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        )}

        {/* Carrito de cursos */}
        <div className="mt-4">
          <h5>🛒 Carrito de matrícula para {anioSeleccionado && periodoSeleccionado ? `año ${anioSeleccionado}, periodo ${periodoSeleccionado}` : 'semestre seleccionado'}</h5>
          {loadingCarrito && <Spinner animation="border" />}
          {!loadingCarrito && cursosCarrito.length === 0 && (
            <p className="text-muted">No tienes cursos añadidos en el carrito para este semestre.</p>
          )}
          {!loadingCarrito && cursosCarrito.length > 0 && (
            <>
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Año</th>
                    <th>Periodo</th>
                  </tr>
                </thead>
                <tbody>
                  {cursosCarrito.map(curso => (
                    <tr key={curso.curso_semestre_id}>
                      <td>{curso.codigo}</td>
                      <td>{curso.nombre}</td>
                      <td>{curso.anio}</td>
                      <td>{curso.periodo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Button
                onClick={handleMatricular}
                disabled={loadingMatricula}
                variant="success"
              >
                {loadingMatricula ? 'Matriculando...' : 'Matricular todos los cursos del carrito'}
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default MatriculaEstudiante;
