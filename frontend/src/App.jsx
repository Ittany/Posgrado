import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import PrivateRoute from './components/PrivateRoute';

import DashboardAdmin from './pages/administrador/DashboardAdmin';
import UsuariosAdmin from './pages/administrador/UsuariosAdmin';
import Cursos from './pages/administrador/Cursos';
import Matriculas from './pages/administrador/Matriculas';
import DetalleMatricula from './pages/administrador/DetalleMatricula';
import Notas from './pages/administrador/Notas';
import EncuestasAdmin from './pages/administrador/Encuestas';
import Respuestas from './pages/administrador/Respuestas';
import Pagos from './pages/administrador/Pagos';
import Exportar from './pages/administrador/Exportar';

import DashboardEstudiante from './pages/estudiante/DashboardEstudiante';
import MatriculaEstudiante from './pages/estudiante/MatriculaEstudiante';

import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        {/* Rutas protegidas de administrador */}
        <Route element={<PrivateRoute rolRequerido="administrador" />}>
          <Route path="/admin" element={<DashboardAdmin />} />
          <Route path="/admin/usuarios" element={<UsuariosAdmin />} />
          <Route path="/admin/cursos" element={<Cursos />} />
          <Route path="/admin/matriculas" element={<Matriculas />} />
          <Route path="/admin/matriculas/:estudianteId" element={<DetalleMatricula />} />
          <Route path="/admin/notas" element={<Notas />} />
          <Route path="/admin/encuestas" element={<EncuestasAdmin />} />
          <Route path="/admin/respuestas" element={<Respuestas />} />
          <Route path="/admin/pagos" element={<Pagos />} />
          <Route path="/admin/exportar" element={<Exportar />} />
        </Route>

        {/* Rutas protegidas de estudiante */}
        <Route element={<PrivateRoute rolRequerido="estudiante" />}>
          <Route path="/estudiante" element={<DashboardEstudiante />} />
          <Route path="/estudiante/matricula" element={<MatriculaEstudiante />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
