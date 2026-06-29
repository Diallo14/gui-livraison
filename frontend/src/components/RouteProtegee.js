import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RouteProtegee({ children, rolesAutorises }) {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ textAlign: 'center', marginTop: 50 }}>Chargement...</p>;

  if (!user) return <Navigate to="/login" replace />;

  if (rolesAutorises && !rolesAutorises.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
