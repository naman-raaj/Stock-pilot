import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Redirects to /login when signed out, and returns to this page after signing in
export default function ProtectedRoute({ children }) {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const location = useLocation();

  if (!accessToken) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}
