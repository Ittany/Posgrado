const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');

const app = express();
const PORT = process.env.PORT || 3001;

const crearAdministrador = require('./routes/administrador/crear_administrador');
const crearEstudiante = require('./routes/administrador/crear_estudiante');
const listarAdministradores = require('./routes/administrador/listar_administradores');
const listarEstudiantes = require('./routes/administrador/listar_estudiantes');
const editarAdmin = require('./routes/administrador/editar_administrador');
const editarEst = require('./routes/administrador/editar_estudiante');
const eliminarUsuario = require('./routes/administrador/eliminar_usuario');
const actualizarUsuario = require('./routes/administrador/actualizar_usuario');
const cambiarEstado = require('./routes/administrador/cambiar_estado');
const crearCurso = require('./routes/administrador/crear_curso');
const crearMencion = require('./routes/administrador/crear_mencion');
const crearSemestre = require('./routes/administrador/crear_semestre');
const cursoSemestreRoutes = require('./routes/administrador/curso');
const matriculasRouter = require('./routes/administrador/matriculas');
const notasRoutes = require('./routes/administrador/notas'); 
const encuestasRoutes = require('./routes/administrador/encuestas');
const respuestasRoutes = require('./routes/administrador/respuestas');
const pagosRoutes = require('./routes/administrador/pagos');
// Rutas de estudiante
const planEstudios = require('./routes/estudiante/plan_estudios');
const matriculaEstudianteRoutes = require('./routes/estudiante/matricula');
const cambiarPassword = require('./routes/estudiante/cambiar_password');
const semestresRoutes = require('./routes/estudiante/semestres');
const historialRoutes = require('./routes/estudiante/historial');
const cursosDisponibles = require('./routes/estudiante/cursos_disponibles');

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin/crear-administrador', crearAdministrador);
app.use('/api/admin/crear-estudiante', crearEstudiante);
app.use('/api/admin/listar-administradores', listarAdministradores);
app.use('/api/admin/listar-estudiantes', listarEstudiantes);
app.use('/api/admin/editar-administrador', editarAdmin);
app.use('/api/admin/editar-estudiante', editarEst);
app.use('/api/admin/eliminar-usuario', eliminarUsuario);
app.use('/api/admin/actualizar-usuario', actualizarUsuario);
app.use('/api/admin/cambiar-estado', cambiarEstado);
app.use('/api/admin/crear-curso', crearCurso);
app.use('/api/admin/crear-mencion', crearMencion);
app.use('/api/admin/crear-semestre', crearSemestre);
app.use('/api/admin/cursos', cursoSemestreRoutes);
app.use('/api/admin/matriculas', matriculasRouter);
app.use('/api/admin/notas', notasRoutes);
app.use('/api/admin/encuestas', encuestasRoutes);
app.use('/api/admin/respuestas', respuestasRoutes);
app.use('/api/admin/pagos', pagosRoutes);
app.use('/api/admin/exportar', require('./routes/administrador/exportar_excel'));
// Rutas Estudiante
app.use('/api/estudiante/plan-estudios', planEstudios);
app.use('/api/estudiante/cambiar-contrasena', cambiarPassword);
app.use('/api/estudiante/matricula', matriculaEstudianteRoutes);
app.use('/api/estudiante/semestres', semestresRoutes);
app.use('/api/estudiante/historial', historialRoutes);
app.use('/api/estudiante/cursos-disponibles', cursosDisponibles);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
