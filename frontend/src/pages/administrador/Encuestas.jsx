import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import NavbarAdmin from '../../components/NavbarAdmin';

import { Button, Modal, Form, Table, Badge } from 'react-bootstrap';
import { FaPlus, FaTrash, FaEdit, FaTimes } from 'react-icons/fa';

export default function Encuestas() {
  const [encuestas, setEncuestas] = useState([]);
  const [menciones, setMenciones] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarPreguntas, setMostrarPreguntas] = useState(false);
  const [nuevaEncuesta, setNuevaEncuesta] = useState({ nombre: '', mencion_id: '', curso_semestre_id: '' });
  const [preguntas, setPreguntas] = useState(['']);
  const [preguntasEditando, setPreguntasEditando] = useState([]);
  const [encuestaIdActual, setEncuestaIdActual] = useState(null);

  useEffect(() => {
    cargarEncuestas();
    cargarMenciones();
  }, []);

  const cargarEncuestas = async () => {
    try {
      const res = await axios.get('/api/admin/encuestas/listar');
      setEncuestas(res.data);
    } catch (error) {
      console.error('Error al cargar encuestas:', error);
    }
  };

  const cargarMenciones = async () => {
    const res = await axios.get('/api/admin/encuestas/menciones');
    setMenciones(res.data);
  };

  const cargarCursos = async (mencion_id) => {
    const res = await axios.get('/api/admin/encuestas/cursos-semestre?mencion_id=' + mencion_id);
    setCursos(res.data);
  };

  const abrirModalCrear = () => {
    setNuevaEncuesta({ nombre: '', mencion_id: '', curso_semestre_id: '' });
    setPreguntas(['']);
    setMostrarModal(true);
  };

  const agregarPregunta = () => setPreguntas([...preguntas, '']);

  const eliminarPregunta = (index) => {
    const nuevas = [...preguntas];
    nuevas.splice(index, 1);
    setPreguntas(nuevas);
  };

  const cambiarPregunta = (index, valor) => {
    const nuevas = [...preguntas];
    nuevas[index] = valor;
    setPreguntas(nuevas);
  };

  const crearEncuesta = async () => {
    try {
      await axios.post('/api/admin/encuestas/crear', {
        nombre: nuevaEncuesta.nombre,
        curso_semestre_id: nuevaEncuesta.curso_semestre_id,
        preguntas
      });
      setMostrarModal(false);
      cargarEncuestas();
    } catch (error) {
      console.error('Error al crear encuesta:', error);
    }
  };

  const cambiarEstado = async (nombre, estado) => {
    try {
      await axios.put(`/api/admin/encuestas/${nombre}/estado`, { nuevoEstado: estado });
      cargarEncuestas();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
    }
  };

  const verPreguntas = async (encuesta_id) => {
    try {
      const res = await axios.get(`/api/admin/encuestas/${encuesta_id}/preguntas`);
      setPreguntasEditando(res.data.map(p => p.texto));
      setEncuestaIdActual(encuesta_id);
      setMostrarPreguntas(true);
    } catch (error) {
      console.error('Error al obtener preguntas:', error);
    }
  };

  const actualizarPreguntas = async () => {
    try {
      await axios.put(`/api/admin/encuestas/${encuestaIdActual}/preguntas`, { preguntas: preguntasEditando });
      setMostrarPreguntas(false);
    } catch (error) {
      console.error('Error al actualizar preguntas:', error);
    }
  };

  return (
        <>
      <NavbarAdmin />
    <div className="p-4">
      <h2 className="mb-3">Gestión de Encuestas</h2>
      <Button variant="primary" onClick={abrirModalCrear} className="mb-3">
        <FaPlus /> Crear Encuesta
      </Button>
      <Table bordered hover>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Curso</th>
            <th>Fecha</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {encuestas.map(e => (
            <tr key={e.encuesta_id}>
              <td>{e.nombre}</td>
              <td>{e.curso} - {e.anio}-{e.periodo}</td>
              <td>{new Date(e.fecha).toLocaleDateString()}</td>
              <td><Badge bg={e.estado === 'activo' ? 'success' : e.estado === 'cancelado' ? 'danger' : 'secondary'}>{e.estado}</Badge></td>
              <td>
                <Button size="sm" variant="success" onClick={() => cambiarEstado(e.nombre, 'finalizado')} className="me-1">Finalizar</Button>
                <Button size="sm" variant="danger" onClick={() => cambiarEstado(e.nombre, 'cancelado')} className="me-1">Cancelar</Button>
                <Button size="sm" variant="info" onClick={() => verPreguntas(e.encuesta_id)}><FaEdit /></Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={mostrarModal} onHide={() => setMostrarModal(false)} size="lg">
        <Modal.Header closeButton><Modal.Title>Crear Encuesta</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-2">
            <Form.Label>Nombre</Form.Label>
            <Form.Control value={nuevaEncuesta.nombre} onChange={(e) => setNuevaEncuesta({ ...nuevaEncuesta, nombre: e.target.value })} />
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>Mención</Form.Label>
            <Form.Select onChange={(e) => {
              const id = e.target.value;
              setNuevaEncuesta({ ...nuevaEncuesta, mencion_id: id, curso_semestre_id: '' });
              cargarCursos(id);
            }} value={nuevaEncuesta.mencion_id}>
              <option value="">Seleccione</option>
              {menciones.map(m => <option key={m.mencion_id} value={m.mencion_id}>{m.nombre}</option>)}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Curso</Form.Label>
            <Form.Select value={nuevaEncuesta.curso_semestre_id} onChange={(e) => setNuevaEncuesta({ ...nuevaEncuesta, curso_semestre_id: e.target.value })}>
              <option value="">Seleccione</option>
              {cursos.map(c => <option key={c.curso_semestre_id} value={c.curso_semestre_id}>{c.nombre} - {c.anio}-{c.periodo}</option>)}
            </Form.Select>
          </Form.Group>

          <h5>Preguntas</h5>
          {preguntas.map((pregunta, i) => (
            <div key={i} className="d-flex align-items-center mb-2">
              <Form.Control value={pregunta} onChange={(e) => cambiarPregunta(i, e.target.value)} className="me-2" />
              <Button variant="danger" onClick={() => eliminarPregunta(i)}><FaTrash /></Button>
            </div>
          ))}
          <Button variant="outline-primary" onClick={agregarPregunta}><FaPlus /> Agregar Pregunta</Button>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setMostrarModal(false)}>Cancelar</Button>
          <Button variant="primary" onClick={crearEncuesta}>Guardar</Button>
        </Modal.Footer>
      </Modal>

      <Modal show={mostrarPreguntas} onHide={() => setMostrarPreguntas(false)} size="lg">
        <Modal.Header closeButton><Modal.Title>Editar Preguntas</Modal.Title></Modal.Header>
        <Modal.Body>
          {preguntasEditando.map((texto, i) => (
            <div key={i} className="d-flex align-items-center mb-2">
              <Form.Control value={texto} onChange={(e) => {
                const nuevas = [...preguntasEditando];
                nuevas[i] = e.target.value;
                setPreguntasEditando(nuevas);
              }} className="me-2" />
              <Button variant="danger" onClick={() => {
                const nuevas = [...preguntasEditando];
                nuevas.splice(i, 1);
                setPreguntasEditando(nuevas);
              }}><FaTrash /></Button>
            </div>
          ))}
          <Button variant="outline-primary" onClick={() => setPreguntasEditando([...preguntasEditando, ''])}><FaPlus /> Agregar</Button>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setMostrarPreguntas(false)}>Cancelar</Button>
          <Button variant="primary" onClick={actualizarPreguntas}>Guardar Cambios</Button>
        </Modal.Footer>
      </Modal>
    </div>
  </>
  );
}


