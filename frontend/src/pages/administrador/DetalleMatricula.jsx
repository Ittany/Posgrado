import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../../services/axios';
import { Table, Button, Alert, Form, Row, Col } from 'react-bootstrap';
import NavbarAdmin from '../../components/NavbarAdmin';
import { BsPlusCircle } from 'react-icons/bs';
import Swal from 'sweetalert2';

const DetalleMatricula = () => {
  const { estudianteId } = useParams();
  const [cursos, setCursos] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [creditosTotales, setCreditosTotales] = useState(0);
  const [historial, setHistorial] = useState([]);
  const [filtroAnio, setFiltroAnio] = useState('');
  const [filtroPeriodo, setFiltroPeriodo] = useState('');
  const MAX_CREDITOS = 15;

  useEffect(() => {
    axios.get(`http://localhost:3001/api/admin/matriculas/${estudianteId}/detalle`)
      .then(res => {
        setCursos(res.data.cursosDisponibles);
        setHistorial(res.data.historial);
      })
      .catch(err => console.error("Error al cargar detalle", err));
  }, [estudianteId]);

  const toggleSeleccion = (curso) => {
    const yaSeleccionado = seleccionados.find(c => c.curso_semestre_id === curso.curso_semestre_id);
    if (yaSeleccionado) {
      setSeleccionados(prev => prev.filter(c => c.curso_semestre_id !== curso.curso_semestre_id));
      setCreditosTotales(prev => prev - curso.creditos);
    } else {
      if (creditosTotales + curso.creditos > MAX_CREDITOS) {
        Swal.fire({
          title: 'Límite excedido',
          text: `No puedes matricular más de ${MAX_CREDITOS} créditos.`,
          icon: 'warning'
        });
        return;
      }
      setSeleccionados(prev => [...prev, curso]);
      setCreditosTotales(prev => prev + curso.creditos);
    }
  };

  const registrarMatricula = () => {
    axios.post('http://localhost:3001/api/admin/matriculas/registrar', {
      estudianteId,
      cursosSeleccionados: seleccionados.map(c => c.curso_semestre_id),
    })
      .then(() => {
        setMensaje('Matrícula registrada con éxito');
        setSeleccionados([]);
        setCreditosTotales(0);
        Swal.fire({
          title: 'Éxito',
          text: 'Matrícula registrada correctamente',
          icon: 'success'
        });
      })
      .catch(err => {
        console.error('Error al registrar matrícula', err);
        setMensaje('Error al registrar matrícula');
        Swal.fire({
          title: 'Error',
          text: 'Hubo un problema al registrar la matrícula',
          icon: 'error'
        });
      });
  };

  const cancelarSeleccion = () => {
    setSeleccionados([]);
    setCreditosTotales(0);
  };

  const cursosFiltrados = cursos.filter(c => {
    return (
      (!filtroAnio || c.anio.toString() === filtroAnio) &&
      (!filtroPeriodo || c.periodo.toString() === filtroPeriodo)
    );
  });

  const cursosPorSemestre = cursosFiltrados.reduce((acc, curso) => {
    const semestre = curso.semestre_id || 'Sin semestre';
    if (!acc[semestre]) acc[semestre] = [];
    acc[semestre].push(curso);
    return acc;
  }, {});

  return (
    <>
      <NavbarAdmin />
      <div className="container mt-4">
        <h3 className="mb-4">Historial Académico</h3>
        <Table bordered responsive>
          <thead>
            <tr>
              <th>Código</th>
              <th>Curso</th>
              <th>Semestre</th>
              <th>Año</th>
              <th>Periodo</th>
              <th>Promedio</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {historial.map((h, i) => (
              <tr key={i}>
                <td>{h.codigo}</td>
                <td>{h.curso}</td>
                <td>{h.semestre}</td>
                <td>{h.anio}</td>
                <td>{h.periodo}</td>
                <td>{h.promedio ?? '-'}</td>
                <td>{h.estado_notas}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <h3 className="mt-5">Matricular Nuevos Cursos</h3>
        {mensaje && <Alert variant="info">{mensaje}</Alert>}

        <Row className="mb-3">
          <Col md={3}>
            <Form.Group controlId="filtroAnio">
              <Form.Label>Año</Form.Label>
              <Form.Control
                type="number"
                value={filtroAnio}
                onChange={e => setFiltroAnio(e.target.value)}
                placeholder="Ej: 2025"
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group controlId="filtroPeriodo">
              <Form.Label>Periodo</Form.Label>
              <Form.Select value={filtroPeriodo} onChange={e => setFiltroPeriodo(e.target.value)}>
                <option value="">Todos</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        {Object.keys(cursosPorSemestre).sort().map((sem) => (
          <div key={sem} className="mt-4">
            <h5>Semestre {sem}</h5>
            <Table bordered responsive>
              <thead>
                <tr>
                  <th></th>
                  <th>Código</th>
                  <th>Curso</th>
                  <th>Créditos</th>
                  <th>Requisito</th>
                  <th>Año</th>
                  <th>Periodo</th>
                </tr>
              </thead>
              <tbody>
                {cursosPorSemestre[sem].map((c) => {
                  const yaMatriculado = ['aprobado', 'cursando'].includes(c.estado_notas);
                  const bloqueado = c.requisitoNoCumplido || yaMatriculado;

                  return (
                    <tr key={c.curso_semestre_id} className={bloqueado ? 'table-secondary' : ''}>
                      <td>
                        <Button
                          variant={seleccionados.some(s => s.curso_semestre_id === c.curso_semestre_id) ? 'danger' : 'primary'}
                          size="sm"
                          disabled={bloqueado}
                          onClick={() => toggleSeleccion(c)}
                        >
                          <BsPlusCircle />
                        </Button>
                      </td>
                      <td>{c.codigo}</td>
                      <td>{c.nombre}</td>
                      <td>{c.creditos}</td>
                      <td>{c.requisito_codigo || 'Ninguno'}</td>
                      <td>{c.anio}</td>
                      <td>{c.periodo}</td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        ))}

        <div className="text-end mt-3">
          <p><strong>Total de Créditos Seleccionados:</strong> {creditosTotales}</p>
          <Button variant="secondary" className="me-2" onClick={cancelarSeleccion} disabled={seleccionados.length === 0}>
            Cancelar
          </Button>
          <Button
            variant="success"
            onClick={registrarMatricula}
            disabled={seleccionados.length === 0}
          >
            Registrar Matrícula
          </Button>
        </div>
      </div>
    </>
  );
};

export default DetalleMatricula;
