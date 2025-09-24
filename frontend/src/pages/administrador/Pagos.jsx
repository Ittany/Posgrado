import React, { useState, useEffect } from 'react';
import axios from '../../services/axios';
import Swal from 'sweetalert2';
import NavbarAdmin from '../../components/NavbarAdmin';
import { Table, Button, Form, Modal, Badge, Image } from 'react-bootstrap';

const Pagos = () => {
  const [estudiantes, setEstudiantes] = useState([]);
  const [search, setSearch] = useState('');
  const [matriculas, setMatriculas] = useState([]);
  const [estudianteSeleccionado, setEstudianteSeleccionado] = useState(null);
  const [modalPago, setModalPago] = useState(false);
  const [modalImagen, setModalImagen] = useState(false);
  const [imagenVoucher, setImagenVoucher] = useState('');
  const [formPago, setFormPago] = useState({
    pago_id: null,
    matricula_id: '',
    monto: '',
    fecha_pago: '',
    estado: '',
    voucher: '',
    comentarios: ''
  });

  useEffect(() => {
    axios.get('/api/admin/pagos/estudiantes')
      .then(res => setEstudiantes(res.data))
      .catch(error => Swal.fire('Error', 'No se pudo cargar la lista de estudiantes', error));
  }, []);

  const buscarMatriculas = (usuario_id) => {
    axios.get(`/api/admin/pagos/matriculas/${usuario_id}`)
      .then(res => {
        setEstudianteSeleccionado(usuario_id);
        setMatriculas(res.data);
      })
      .catch(error  => Swal.fire('Error', 'No se pudo cargar el historial de matrículas', error));
  };

  const abrirModalPago = (matricula) => {
    if (matricula.pago) {
      setFormPago({ ...matricula.pago, matricula_id: matricula.matricula_id });
    } else {
      setFormPago({
        pago_id: null,
        matricula_id: matricula.matricula_id,
        monto: '',
        fecha_pago: '',
        estado: '',
        voucher: '',
        comentarios: ''
      });
    }
    setModalPago(true);
  };

  const guardarPago = () => {
    const { monto, estado } = formPago;

    if (!monto || isNaN(monto) || parseFloat(monto) <= 0 || !/^\d+(\.\d{1,2})?$/.test(monto)) {
      return Swal.fire('Monto inválido', 'Debe ingresar un número válido con máximo 2 decimales.', 'warning');
    }

    if (!estado) {
      return Swal.fire('Estado requerido', 'Debe seleccionar un estado.', 'warning');
    }

    if (estado !== 'pago pendiente' && !formPago.voucher) {
      return Swal.fire('Voucher requerido', 'Debe ingresar la URL del voucher.', 'warning');
    }

    const endpoint = formPago.pago_id
      ? `/api/admin/pagos/pago/${formPago.pago_id}`
      : '/api/admin/pagos/pago';

    const metodo = formPago.pago_id ? 'put' : 'post';

    axios[metodo](endpoint, formPago)
      .then(() => {
        Swal.fire('Éxito', 'Pago guardado correctamente.', 'success');
        buscarMatriculas(estudianteSeleccionado);
        setModalPago(false);
      })
      .catch(() => Swal.fire('Error', 'No se pudo guardar el pago.', 'error'));
  };

  const abrirImagen = (url) => {
    setImagenVoucher(url);
    setModalImagen(true);
  };

  const badgeEstado = (estado) => {
    switch (estado) {
      case 'pago pendiente': return 'secondary';
      case 'pago enviado': return 'info';
      case 'pago en revision': return 'warning';
      case 'pago rechazado': return 'danger';
      case 'pago en observación': return 'dark';
      case 'pago aceptado': return 'success';
      default: return 'secondary';
    }
  };

  const estudiantesFiltrados = estudiantes.filter(e =>
    `${e.nombres} ${e.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
    e.dni?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <NavbarAdmin />
      <div className="usuarios-admin-tabs">
        <h4>Pagos por estudiante</h4>
        <Form.Control
          type="text"
          placeholder="Buscar por DNI o Apellido"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3"
        />

        <Table bordered hover>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>DNI</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {estudiantesFiltrados.map((e, i) => (
              <tr key={i}>
                <td>{e.nombres} {e.apellidos}</td>
                <td>{e.dni}</td>
                <td>
                  <Button variant="primary" onClick={() => buscarMatriculas(e.usuario_id)}>
                    Ver Pagos
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {matriculas.length > 0 && (
          <>
            <h5 className="mt-4">Historial de Matrículas</h5>
            {Object.entries(groupBySemestre(matriculas)).map(([semestre, registros], i) => (
              <div key={i} className="mb-4">
                <h6>{semestre}</h6>
                <Table bordered size="sm">
                  <thead>
                    <tr>
                      <th>Curso</th>
                      <th>Estado</th>
                      <th>Acción</th>
                      <th>Voucher</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registros.map((m, idx) => (
                      <tr key={idx}>
                        <td>{m.curso}</td>
                        <td>
                          {m.pago ? (
                            <Badge bg={badgeEstado(m.pago.estado)}>{m.pago.estado}</Badge>
                          ) : (
                            <Badge bg="secondary">Sin pago</Badge>
                          )}
                        </td>
                        <td>
                          <Button variant="info" size="sm" onClick={() => abrirModalPago(m)}>
                            {m.pago ? 'Editar Pago' : 'Registrar Pago'}
                          </Button>
                        </td>
                        <td>
                          {m.pago?.voucher && m.pago.estado !== 'pago pendiente' ? (
                            <Button
                              variant="light"
                              size="sm"
                              onClick={() => abrirImagen(m.pago.voucher)}
                            >
                              Ver Imagen
                            </Button>
                          ) : (
                            <span>-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ))}
          </>
        )}

        {/* Modal Pago */}
        <Modal show={modalPago} onHide={() => setModalPago(false)}>
          <Modal.Header closeButton>
            <Modal.Title>{formPago.pago_id ? 'Editar Pago' : 'Registrar Pago'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-2">
              <Form.Label>Monto</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                min="0"
                value={formPago.monto}
                onChange={e => setFormPago({ ...formPago, monto: e.target.value })}
                placeholder="0.00"
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Fecha de Pago</Form.Label>
              <Form.Control
                type="date"
                value={formPago.fecha_pago?.split('T')[0] || ''}
                disabled
                readOnly
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Estado</Form.Label>
              <Form.Select
                value={formPago.estado}
                onChange={e => setFormPago({ ...formPago, estado: e.target.value })}
              >
                <option value="">Seleccione</option>
                <option value="pago pendiente">pago pendiente</option>
                <option value="pago enviado">pago enviado</option>
                <option value="pago en revision">pago en revision</option>
                <option value="pago rechazado">pago rechazado</option>
                <option value="pago en observación">pago en observación</option>
                <option value="pago aceptado">pago aceptado</option>
              </Form.Select>
            </Form.Group>

            {formPago.estado !== 'pago pendiente' && (
              <Form.Group className="mb-2">
                <Form.Label>URL del Voucher</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="https://..."
                  value={formPago.voucher}
                  onChange={e => setFormPago({ ...formPago, voucher: e.target.value })}
                />
              </Form.Group>
            )}

            <Form.Group className="mb-2">
              <Form.Label>Comentarios</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formPago.comentarios}
                onChange={e => setFormPago({ ...formPago, comentarios: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setModalPago(false)}>Cancelar</Button>
            <Button variant="primary" onClick={guardarPago}>Guardar</Button>
          </Modal.Footer>
        </Modal>

        {/* Modal Imagen Voucher */}
        <Modal show={modalImagen} onHide={() => setModalImagen(false)} centered size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Voucher de Pago</Modal.Title>
          </Modal.Header>
          <Modal.Body className="text-center">
            {imagenVoucher ? (
              <Image src={imagenVoucher} alt="voucher" fluid />
            ) : (
              <p>No hay imagen disponible</p>
            )}
          </Modal.Body>
        </Modal>
      </div>
    </>
  );
};

const groupBySemestre = (matriculas) => {
  const agrupado = {};
  matriculas.forEach(m => {
    const key = `${m.anio} - ${m.periodo}`;
    if (!agrupado[key]) agrupado[key] = [];
    agrupado[key].push(m);
  });
  return agrupado;
};

export default Pagos;
