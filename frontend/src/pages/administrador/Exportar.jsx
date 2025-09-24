import React, { useState, useEffect } from 'react';
import axios from '../../services/axios';
import Swal from 'sweetalert2';
import { Button, Form, Container, Row, Col } from 'react-bootstrap';
import NavbarAdmin from '../../components/NavbarAdmin';

const Exportar = () => {
  const [cursos, setCursos] = useState([]);
  const [anios, setAnios] = useState([]);
  const [periodos, setPeriodos] = useState([]);

  const [curso, setCurso] = useState('');
  const [anio, setAnio] = useState('');
  const [periodo, setPeriodo] = useState('');

  useEffect(() => {
    axios.get('/api/admin/exportar/cursos/disponibles')
      .then(res => setCursos(res.data))
      .catch(err => console.error('Error al obtener cursos:', err));
  }, []);

  useEffect(() => {
    setAnios([]);
    setAnio('');
    setPeriodo('');
    setPeriodos([]);

    if (curso) {
      axios.get(`/api/admin/exportar/cursos/anios?curso=${encodeURIComponent(curso)}`)
        .then(res => setAnios(res.data))
        .catch(err => console.error('Error al obtener años:', err));
    }
  }, [curso]);

  useEffect(() => {
  setPeriodos([]);
  setPeriodo('');
  if (curso && anio) {
    axios.get(`/api/admin/exportar/cursos/periodos?curso=${encodeURIComponent(curso)}&anio=${anio}`)
      .then(res => setPeriodos(res.data))
      .catch(err => console.error('Error al obtener periodos:', err));
  }
  }, [curso, anio]);

  const descargarExcel = () => {
    if (!curso || !anio || !periodo) {
      Swal.fire('Faltan datos', 'Completa todos los campos', 'warning');
      return;
    }

    axios.get(`/api/admin/exportar/respuestas/descargar`, {
      params: { curso, anio, periodo },
      responseType: 'blob'
    }).then((res) => {
      const blob = new Blob([res.data], { type: res.headers['content-type'] });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `Respuestas_${curso}_${anio}_${periodo}.xlsx`;
      link.click();
    }).catch(err => {
      const msg = err?.response?.data?.error || 'Error desconocido';
      Swal.fire('No se pudo descargar', msg, 'info');
    });
  };

  return (
    <>
      <NavbarAdmin />
      <Container className="mt-4">
        <h4>Exportar respuestas de encuesta a Excel</h4>
        <Row className="mb-3">
          <Col>
            <Form.Label>Curso</Form.Label>
            <Form.Select value={curso} onChange={(e) => setCurso(e.target.value)}>
              <option value="">-- Selecciona un curso --</option>
              {cursos.map((c, i) => (
                <option key={i} value={c.nombre}>{c.nombre}</option>
              ))}
            </Form.Select>
          </Col>
          <Col>
            <Form.Label>Año</Form.Label>
            <Form.Select value={anio} onChange={(e) => setAnio(e.target.value)} disabled={!anios.length}>
              <option value="">-- Selecciona año --</option>
              {anios.map((a, i) => (
                <option key={i} value={a.anio}>{a.anio}</option>
              ))}
            </Form.Select>
          </Col>
          <Col>
            <Form.Label>Periodo</Form.Label>
            <Form.Select value={periodo} onChange={(e) => setPeriodo(e.target.value)} disabled={!periodos.length}>
              <option value="">-- Selecciona periodo --</option>
              {periodos.map((p, i) => (
                <option key={i} value={p.periodo}>{p.periodo}</option>
              ))}
            </Form.Select>
          </Col>
        </Row>
        <Button onClick={descargarExcel} variant="primary">Descargar Excel</Button>
      </Container>
    </>
  );
};

export default Exportar;
