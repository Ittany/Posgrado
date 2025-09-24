import React, { useEffect, useState } from 'react';
import axios from '../../services/axios';
import { Table, Form, Button, Row, Col, Modal } from 'react-bootstrap';
import { FaEdit, FaSave } from 'react-icons/fa';
import NavbarAdmin from '../../components/NavbarAdmin';
import Swal from 'sweetalert2';

const Notas = () => {
  const [anios, setAnios] = useState([]);
  const [anio, setAnio] = useState('');
  const [periodo, setPeriodo] = useState('1');
  const [filtro, setFiltro] = useState('');
  const [estudiantes, setEstudiantes] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [cursosNotas, setCursosNotas] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editandoNota, setEditandoNota] = useState(null);

  // Cargar años disponibles desde el backend
  useEffect(() => {
    axios.get('http://localhost:3001/api/admin/notas/anios-periodos')
      .then(res => {
        const listaAnios = res.data.map(item => item.anio);
        setAnios(listaAnios);
        if (listaAnios.length > 0) setAnio(Number(listaAnios[0]));
      })
      .catch(err => console.error('Error al cargar años:', err));
  }, []);

  // Cargar estudiantes cada vez que cambie año, periodo o filtro
  useEffect(() => {
    if (!anio) return;
    axios.get(`http://localhost:3001/api/admin/notas/estudiantes?anio=${Number(anio)}&periodo=${Number(periodo)}&filtro=${filtro}`)
      .then(res => setEstudiantes(res.data))
      .catch(err => console.error('Error al cargar estudiantes:', err));
  }, [anio, periodo, filtro]);

  const cargarNotasEstudiante = (id) => {
    setSeleccionado(id);
    axios.get(`http://localhost:3001/api/admin/notas/${id}?anio=${Number(anio)}&periodo=${Number(periodo)}`)
      .then(res => setCursosNotas(res.data ?? []))
      .catch(err => {
        console.error('Error al cargar notas:', err);
        setCursosNotas([]);
      });
  };

  const handleEditar = (nota) => {
    setEditandoNota({ ...nota });
    setModalVisible(true);
  };

  const calcularEstado = (n1, n2, n3) => {
    if (n1 !== null || n2 !== null || n3 !== null) {
      if (n1 !== null && n2 !== null && n3 !== null) {
        const promedio = parseFloat(((n1 + n2 + n3) / 3).toFixed(2));
        return {
          promedio,
          estado: promedio >= 11 ? 'aprobado' : 'desaprobado'
        };
      }
      return { promedio: null, estado: 'cursando' };
    }
    return { promedio: null, estado: 'no cursado' };
  };

  const guardarNota = () => {
    const notas = [editandoNota.nota1, editandoNota.nota2, editandoNota.nota3];

    for (let i = 0; i < notas.length; i++) {
      const nota = notas[i];
      if (nota !== null && (nota < 0 || nota > 20)) {
        Swal.fire({
          icon: 'error',
          title: 'Nota inválida',
          text: `La Nota ${i + 1} debe estar entre 0 y 20.`,
        });
        return;
      }
    }

    const { promedio, estado } = calcularEstado(...notas);

    axios.put(`http://localhost:3001/api/admin/notas/${editandoNota.nota_id}`, {
      nota1: editandoNota.nota1,
      nota2: editandoNota.nota2,
      nota3: editandoNota.nota3,
      promedio,
      estado_notas: estado
    }).then(() => {
      setCursosNotas(prev =>
        prev.map(n =>
          n.nota_id === editandoNota.nota_id
            ? { ...n, nota1: editandoNota.nota1, nota2: editandoNota.nota2, nota3: editandoNota.nota3, promedio, estado_notas: estado }
            : n
        )
      );
      setModalVisible(false);
      Swal.fire('Guardado', 'Notas actualizadas correctamente.', 'success');
    }).catch(err => {
      console.error('Error al guardar nota', err);
      Swal.fire('Error', 'No se pudo guardar la nota.', 'error');
    });
  };

  return (
    <>
      <NavbarAdmin />
      <div className="container mt-4">
        <h3>Gestión de Notas</h3>

        <Row className="mb-3">
          <Col md={4}>
            <Form.Control
              type="text"
              placeholder="Buscar por DNI o Apellido"
              value={filtro}
              onChange={e => setFiltro(e.target.value)}
            />
          </Col>
          <Col md={2}>
            <Form.Select value={anio} onChange={e => setAnio(Number(e.target.value))}>
              {anios.map((a, i) => (
                <option key={i} value={a}>{a}</option>
              ))}
            </Form.Select>
          </Col>
          <Col md={2}>
            <Form.Select value={periodo} onChange={e => setPeriodo(e.target.value)}>
              <option value="1">Periodo 1</option>
              <option value="2">Periodo 2</option>
            </Form.Select>
          </Col>
        </Row>

        <Table bordered hover>
          <thead>
            <tr>
              <th>DNI</th>
              <th>Nombre</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {estudiantes.map(est => (
              <tr key={est.estudiante_id}>
                <td>{est.dni}</td>
                <td>{est.nombres} {est.apellidos}</td>
                <td>
                  <Button variant="info" size="sm" onClick={() => cargarNotasEstudiante(est.estudiante_id)}>
                    Ver Cursos
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {seleccionado && (
          <>
            <h5 className="mt-4">Cursos del Estudiante</h5>
            <Table bordered>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Curso</th>
                  <th>Notas</th>
                  <th>Promedio</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cursosNotas?.filter(n => n != null).map(n => (
                  <tr key={n.nota_id}>
                    <td>{n.codigo}</td>
                    <td>{n.curso}</td>
                    <td>
                      {[n.nota1, n.nota2, n.nota3].map((nota, i) => (
                        <span key={i}>{nota ?? '-'}{i < 2 ? ', ' : ''}</span>
                      ))}
                    </td>
                    <td>{n.promedio ?? '-'}</td>
                    <td>
                      <span className={`badge bg-${
                        n.estado_notas === 'aprobado'
                          ? 'success'
                          : n.estado_notas === 'desaprobado'
                          ? 'danger'
                          : 'secondary'
                      }`}>
                        {n.estado_notas ?? 'cursando'}
                      </span>
                    </td>
                    <td>
                      <Button variant="warning" size="sm" onClick={() => handleEditar(n)}>
                        <FaEdit />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </>
        )}

        <Modal show={modalVisible} onHide={() => setModalVisible(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Editar Notas</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {[1, 2, 3].map(i => (
              <Form.Group className="mb-2" key={i}>
                <Form.Label>Nota {i}</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  max="20"
                  step="0.01"
                  value={editandoNota?.[`nota${i}`] ?? ''}
                  onChange={e => {
                    const valor = e.target.value;
                    setEditandoNota({
                      ...editandoNota,
                      [`nota${i}`]: valor === '' ? null : parseFloat(valor)
                    });
                  }}
                />
              </Form.Group>
            ))}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setModalVisible(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={guardarNota}>
              <FaSave /> Guardar
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
};

export default Notas;
