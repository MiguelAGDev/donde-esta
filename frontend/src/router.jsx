import { createBrowserRouter } from 'react-router';
import Raiz from './Raiz.jsx';
import ErrorRuta from './pages/ErrorRuta.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Inicio from './pages/Inicio.jsx';
import Objetos from './pages/Objetos.jsx';
import Detalle from './pages/Detalle.jsx';
import NuevoObjeto from './pages/NuevoObjeto.jsx';
import EditarObjeto from './pages/EditarObjeto.jsx';
import MisReportes from './pages/MisReportes.jsx';
import PanelAdmin from './pages/PanelAdmin.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import Verificar from './pages/Verificar.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

export const router = createBrowserRouter([
  {
    element: <Raiz />,
    children: [
      {
        // Ruta sin path: si una página truena, el error se muestra dentro del layout.
        errorElement: <ErrorRuta />,
        children: [
          { index: true, element: <Inicio /> },
          { path: 'objetos', element: <Objetos /> },
          { path: 'objetos/:id', element: <Detalle /> },
          {
            element: <RutaProtegida />,
            children: [
              { path: 'objetos/nuevo', element: <NuevoObjeto /> },
              { path: 'mis-reportes', element: <MisReportes /> },
            ],
          },
          {
            element: <RutaProtegida soloAdmin />,
            children: [
              { path: 'objetos/:id/editar', element: <EditarObjeto /> },
              { path: 'admin', element: <PanelAdmin /> },
            ],
          },
          { path: 'login', element: <Login /> },
          { path: 'registro', element: <Registro /> },
          { path: 'verificar', element: <Verificar /> },
          { path: '*', element: <NoEncontrado /> },
        ],
      },
    ],
  },
]);
