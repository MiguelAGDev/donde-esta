import TemaProvider from './context/TemaProvider.jsx';
import ToastProvider from './context/ToastProvider.jsx';
import AuthProvider from './context/AuthProvider.jsx';
import Layout from './components/layout/Layout.jsx';

// Elemento raíz del router: AuthProvider usa useNavigate, por eso vive dentro del router.
export default function Raiz() {
  return (
    <TemaProvider>
      <ToastProvider>
        <AuthProvider>
          <Layout />
        </AuthProvider>
      </ToastProvider>
    </TemaProvider>
  );
}
