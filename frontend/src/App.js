import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RouteProtegee from './components/RouteProtegee';

import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/Client/ClientDashboard';
import CommerceDashboard from './pages/Commerce/CommerceDashboard';
import LivreurDashboard from './pages/Livreur/LivreurDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/client" element={
            <RouteProtegee rolesAutorises={['client']}>
              <ClientDashboard />
            </RouteProtegee>
          } />

          <Route path="/commerce" element={
            <RouteProtegee rolesAutorises={['commercant', 'admin']}>
              <CommerceDashboard />
            </RouteProtegee>
          } />

          <Route path="/livreur" element={
            <RouteProtegee rolesAutorises={['livreur']}>
              <LivreurDashboard />
            </RouteProtegee>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
