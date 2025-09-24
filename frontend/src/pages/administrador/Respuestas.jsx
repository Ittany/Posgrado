import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import NavbarAdmin from '../../components/NavbarAdmin';
import { useNavigate } from 'react-router-dom';
import { Tabs, Tab, Table, Button, Badge, Form } from 'react-bootstrap';
import "../css/Respuestas.css";

const Respuestas = () => {
  const [estudiantes, setEstudiantes] = useState([]);
  const [encuestas, setEncuestas] = useState([]);
  const [respuestas, setRespuestas] = useState([]);
  const [estadoEncuesta, setEstadoEncuesta] = useState('');
  const [key, setKey] = useState('estudiantes');
  const [search, setSearch] = useState('');
  const [subtitulo, setSubtitulo] = useState('');

  useEffect(() => {
    axios.get('/api/admin/respuestas/estudiantes')
      .then(res => setEstudiantes(res.data))
      .catch(err => console.error('Error al obtener estudiantes:', err));
  }, []);

  const seleccionarEstudiante = (usuario_id, anio, periodo) => {
    axios.get(`/api/admin/respuestas/encuestas/${usuario_id}`)
      .then(res => {
        setEncuestas(res.data);
        setKey('encuestas');
        setRespuestas([]);
        setEstadoEncuesta('');
        setSubtitulo(`${anio} - ${periodo}`);
      })
      .catch(err => console.error('Error al obtener encuestas:', err));
  };

  const verRespuestas = (encuesta_id) => {
    axios.get(`/api/admin/respuestas/detalle/${encuesta_id}`)
      .then(res => {
        setRespuestas(res.data.respuestas);
        setEstadoEncuesta(res.data.estado);
      })
      .catch(err => console.error('Error al obtener respuestas:', err));
  };

  const filtrarEstudiantes = estudiantes.filter(e =>
    `${e.nombres} ${e.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
    e.dni?.toLowerCase().includes(search.toLowerCase())
  );
  const navigate = useNavigate();


  return (
   <>
    <NavbarAdmin />
    <div className="respuestas-container">
      <Button variant="success" className="mb-3" onClick={() => navigate('/admin/exportar')}>
      Exportar Respuestas a Excel
    </Button>
    <Tabs activeKey={key} onSelect={(k) => setKey(k)} className="mb-3">
      <Tab eventKey="estudiantes" title="Estudiantes">
        <Form.Control
          type="text"
          placeholder="Buscar por DNI o Apellido"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3"
        />
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Semestre</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {filtrarEstudiantes.map((e, i) => (
              <tr key={i}>
                <td>{e.nombres} {e.apellidos}</td>
                <td>{e.anio} - {e.periodo}</td>
                <td>
                  <Button variant="info" size="sm" onClick={() => seleccionarEstudiante(e.usuario_id, e.anio, e.periodo)}>
                    Ver encuestas
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Tab>

      <Tab eventKey="encuestas" title="Encuestas">
        <h5 className="mb-2">{subtitulo ? `Encuestas del semestre: ${subtitulo}` : 'Primero seleccione un estudiante'}</h5>
        <Table bordered>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Curso</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {encuestas.map((encuesta) => (
              <tr key={encuesta.encuesta_id}>
                <td>{encuesta.nombre}</td>
                <td>{encuesta.curso}</td>
                <td>{new Date(encuesta.fecha).toLocaleString()}</td>
                <td><Badge bg={badgeColor(encuesta.estado)}>{encuesta.estado}</Badge></td>
                <td>
                  <Button variant="secondary" size="sm" onClick={() => verRespuestas(encuesta.encuesta_id)}>
                    Ver respuestas
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {estadoEncuesta && (
          <div>
            <h6 className="mt-4">Estado: <Badge bg={badgeColor(estadoEncuesta)}>{estadoEncuesta}</Badge></h6>
            {estadoEncuesta === 'finalizado' ? (
              <Table striped bordered size="sm" className="mt-2">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Pregunta</th>
                    <th>Respuesta</th>
                  </tr>
                </thead>
                <tbody>
                  {respuestas.map((r, i) => (
                    <tr key={i}>
                      <td>{r.pregunta_numero}</td>
                      <td>{r.texto}</td>
                      <td>{r.valor ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <p className="mt-3">La encuesta aún no está finalizada.</p>
            )}
          </div>
        )}
      </Tab>
    </Tabs>
    </div>
    </>
  );
};

const badgeColor = (estado) => {
  switch (estado) {
    case 'activo': return 'success';
    case 'cancelado': return 'danger';
    case 'finalizado': return 'primary';
    case 'no respondido': return 'secondary';
    default: return 'dark';
  }
};

export default Respuestas;