import React, { useEffect, useState } from 'react';
import NavbarAdmin from '../../components/NavbarAdmin';
import { useNavigate } from 'react-router-dom';
import axios from '../../services/axios';
import { Table, Button, Form, Row, Col } from 'react-bootstrap';

const Matriculas = () => {
  const [estudiantes, setEstudiantes] = useState([]);
  const [todos, setTodos] = useState([]);
  const [menciones, setMenciones] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [mencionFiltro, setMencionFiltro] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    obtenerDatos();
  }, []);

  const obtenerDatos = async () => {
    try {
      const resEst = await axios.get('http://localhost:3001/api/admin/matriculas/listar-estudiantes');
      const resMen = await axios.get('http://localhost:3001/api/admin/matriculas/menciones');
      setEstudiantes(resEst.data);
      setTodos(resEst.data);
      setMenciones(resMen.data);
    } catch (err) {
      console.error('Error al obtener datos:', err);
    }
  };

  const handleBusqueda = (e) => {
    const texto = e.target.value.toLowerCase();
    setBusqueda(texto);
    filtrar(texto, mencionFiltro);
  };

  const handleMencionCambio = (e) => {
    const mencion = e.target.value;
    setMencionFiltro(mencion);
    filtrar(busqueda, mencion);
  };

  const filtrar = (texto, mencion) => {
    let filtrados = [...todos];

    if (texto) {
      filtrados = filtrados.filter(est =>
        est.dni.includes(texto) || est.apellidos.toLowerCase().includes(texto)
      );
    }

    if (mencion) {
      filtrados = filtrados.filter(est => est.mencion === mencion);
    }

    setEstudiantes(filtrados);
  };

  return (
    <>
      <NavbarAdmin />
      <div className="container mt-4">
        <h2 className="mb-4">Estudiantes</h2>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Control
              type="text"
              placeholder="Buscar por DNI o Apellido"
              value={busqueda}
              onChange={handleBusqueda}
            />
          </Col>

          <Col md={4}>
            <Form.Select onChange={handleMencionCambio} value={mencionFiltro}>
              <option value="">Filtrar por Mención</option>
              {menciones.map(m => (
                <option key={m.mencion_id} value={m.nombre}>{m.nombre}</option>
              ))}
            </Form.Select>
          </Col>

          <Col md={2}>
            <Button variant="secondary" onClick={() => {
              setBusqueda('');
              setMencionFiltro('');
              setEstudiantes(todos);
            }}>
              Limpiar
            </Button>
          </Col>
        </Row>

        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>DNI</th>
              <th>Apellidos</th>
              <th>Nombres</th>
              <th>Mención</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {estudiantes.map(est => (
              <tr key={est.estudiante_id}>
                <td>{est.dni}</td>
                <td>{est.apellidos}</td>
                <td>{est.nombres}</td>
                <td>{est.mencion}</td>
                <td>
                  <Button
                    variant="success"
                    onClick={() => navigate(`/admin/matriculas/${est.estudiante_id}`)}
                  >
                    Ver matrículas
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  );
};

export default Matriculas;
