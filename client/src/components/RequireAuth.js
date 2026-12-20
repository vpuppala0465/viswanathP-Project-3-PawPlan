import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { useAuth } from './AuthContext';

function RequireAuth({ children, staff = false }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return <div className="text-center py-5"><Spinner animation="border" /></div>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (staff && user.role !== 'staff') {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default RequireAuth;
