import React, { useEffect, useState } from 'react';
import { Button, Modal, Form } from 'react-bootstrap';
import axios from '../../services/axios';
import Swal from 'sweetalert2';
import NavbarEstudiante from '../../components/NavbarEstudiante';
import html2pdf from 'html2pdf.js';
import { FaCalendarAlt, FaClock, FaGraduationCap, FaStar, FaLaptop, FaChalkboardTeacher } from 'react-icons/fa';
import '../css/DashboardEstudiante.css';

const DashboardEstudiante = () => {
  const nombres = localStorage.getItem('nombres') || 'Estudiante';
  const usuario_id = localStorage.getItem('usuario_id');

  const [perfil, setPerfil] = useState(null);
  const [showPlan, setShowPlan] = useState(false);
  const [showPerfil, setShowPerfil] = useState(false);
  const [nuevaClave, setNuevaClave] = useState('');
  const [planTexto, setPlanTexto] = useState('');

  useEffect(() => {
    if (showPlan && usuario_id) {
      axios.get(`http://localhost:3001/api/estudiante/plan-estudios/${usuario_id}`)
        .then((res) => setPlanTexto(res.data))
        .catch(() => setPlanTexto('Error al cargar el plan.'));
    }
  }, [showPlan]);

  useEffect(() => {
    if (showPerfil && usuario_id) {
      axios.get(`http://localhost:3001/api/estudiante/cambiar-contrasena/${usuario_id}`)
        .then((res) => setPerfil(res.data))
        .catch(() => {
          setPerfil(null);
          Swal.fire('Error', 'No se pudo cargar el perfil.', 'error');
        });
    }
  }, [showPerfil]);

  const handleGuardarClave = async () => {
    const claveLimpia = nuevaClave.trim();

    if (!claveLimpia) {
      Swal.fire('🔒 Sin cambios', 'No se modificó la contraseña.', 'info');
      setShowPerfil(false);
      setNuevaClave('');
      return;
    }

    if (claveLimpia.length < 8) {
      Swal.fire('❌ Muy corta', 'La contraseña debe tener al menos 8 caracteres.', 'error');
      return;
    }

    try {
      await axios.post('http://localhost:3001/api/estudiante/cambiar-contrasena', {
        usuario_id,
        nuevaClave: claveLimpia,
      });

      Swal.fire('✅ Éxito', 'Tu contraseña fue actualizada correctamente.', 'success');
      setShowPerfil(false);
      setNuevaClave('');
    } catch (error) {
      Swal.fire('❌ Error', error?.response?.data?.error || 'No se pudo actualizar la contraseña.', 'error');
    }
  };

  const handleDescargarPDF = () => {
    const element = document.getElementById('contenido-plan-estudios');
    html2pdf().from(element).save('plan_estudios.pdf');
  };

  return (
    <>
      <NavbarEstudiante />
      <div className="dashboard-estudiante text-center p-4">
        <h2 className="titulo-bienvenida">Bienvenido, {nombres}</h2>
        <div className="mt-5 d-flex justify-content-center gap-3 flex-wrap">
          <Button variant="primary" onClick={() => setShowPlan(true)}>
            Ver Plan de Estudios
          </Button>
          <Button variant="secondary" onClick={() => {
            setNuevaClave('');
            setShowPerfil(true);
          }}>
            Editar Perfil
          </Button>
        </div>

        <div className="row justify-content-center mb-4">
          <div className="col-md-6 col-lg-3 mb-3">
            <div className="atencion-card">
              <FaClock />
              <h5>Atención Presencial</h5>
              <p>Lunes a viernes</p>
              <p>10:00 am - 03:00 pm</p>
            </div>
          </div>
          <div className="col-md-6 col-lg-3 mb-3">
            <div className="atencion-card">
              <FaLaptop />
              <h5>Atención Virtual</h5>
              <p>Lunes a viernes</p>
              <p>10:00 am - 01:00 pm</p>
            </div>
          </div>
        </div>

        <div className="row justify-content-center g-4">
          <div className="col-md-6 col-lg-5 info-card text-start">
            <h5><FaCalendarAlt /> Duración</h5>
            <p>
              Tiene una duración de 2 años de estudio comprendidos en 4 semestres con vacaciones
              a mitad de año y enero, febrero y marzo. Se toma en cuenta días feriados, se realizan Full Day para ocasiones extraordinarias.
            </p>
          </div>

          <div className="col-md-6 col-lg-5 info-card text-start">
            <h5><FaGraduationCap /> Perfil de egresado</h5>
            <p>
              El Maestr@ en Contabilidad será líder investigador e innovador, con formación académica, científica y humanista, capaz de asumir responsabilidades gerenciales y contribuir con el desarrollo sostenible del país.
            </p>
          </div>

          <div className="col-md-6 col-lg-5 info-card text-start">
            <h5><FaStar /> Beneficios</h5>
            <p>
              El estudiante podrá acceder al Diplomado de Posgrado de 12 créditos, que se certificará al término del primer año de estudios.
            </p>
          </div>
        </div>

        
      </div>

      {/* Modal: Plan de Estudios */}
      <Modal show={showPlan} onHide={() => setShowPlan(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Plan de Estudios</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div id="contenido-plan-estudios">
            {planTexto && planTexto.ciclos ? (
              <>
                <h5 className="text-center mb-4">{planTexto.nombre}</h5>
                {planTexto.ciclos.map((ciclo, index) => (
                  <div key={index} className="mb-4">
                    <h6 className="mb-2">{ciclo.nombre}</h6>
                    <table className="table table-bordered table-sm">
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          <th>Cod</th>
                          <th>Asignatura</th>
                          <th>HT</th>
                          <th>HP</th>
                          <th>TH</th>
                          <th>C</th>
                          <th>Requisito</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ciclo.asignaturas.map((a, i) => (
                          <tr key={i}>
                            <td>{a.nro}</td>
                            <td>{a.cod}</td>
                            <td>{a.asignatura}</td>
                            <td>{a.ht}</td>
                            <td>{a.hp}</td>
                            <td>{a.th}</td>
                            <td>{a.c}</td>
                            <td>{a.requisito}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="table-secondary">
                          <td colSpan="3">Total</td>
                          <td>{ciclo.total.ht}</td>
                          <td>{ciclo.total.hp}</td>
                          <td>{ciclo.total.th}</td>
                          <td>{ciclo.total.c}</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ))}
              </>
            ) : (
              <p>No disponible</p>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button className="btn-descargar" onClick={handleDescargarPDF}>Descargar PDF</Button>
          <Button className="btn-cerrar-plan" onClick={() => setShowPlan(false)}>Cerrar</Button>
        </Modal.Footer>
      </Modal>

      {/* Modal: Editar Perfil */}
      <Modal show={showPerfil} onHide={() => setShowPerfil(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Perfil del Estudiante</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {perfil ? (
            <>
              <p><strong>Nombres:</strong> {perfil.nombres}</p>
              <p><strong>Apellidos:</strong> {perfil.apellidos}</p>
              <p><strong>DNI:</strong> {perfil.dni}</p>
              <p><strong>Mención:</strong> {perfil.mencion}</p>
              <p><strong>Estado Académico:</strong> {perfil.estado_academico}</p>
              <hr />
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Nueva Contraseña</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Ingrese nueva contraseña (opcional)"
                    value={nuevaClave}
                    onChange={(e) => setNuevaClave(e.target.value)}
                  />
                  <Form.Text className="text-muted">
                    Si no desea cambiarla, deje el campo vacío.
                  </Form.Text>
                </Form.Group>
              </Form>
            </>
          ) : (
            <p>No se pudo cargar el perfil.</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button className="btn-guardar" onClick={handleGuardarClave}>Guardar cambios</Button>
          <Button className="btn-cancelar" onClick={() => setShowPerfil(false)}>Cancelar</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default DashboardEstudiante;
