import { useParams, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MembreTasksPage from '../pages/MembreTasksPage';

function MembreTaskAccess() {
  const { membreId } = useParams();
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Chargement...</div>;
  }

  // Check if user is authenticated and has 'membre' role
  if (!user || user.role !== 'membre') {
    return <Navigate to="/login" replace />;
  }

  // Check if the logged-in member is trying to access their own tasks
  if (user.memberId !== membreId) {
    return <Navigate to="/unauthorized" replace />;
  }

  // If all checks pass, render the MembreTasksPage
  return <MembreTasksPage />;
}

export default MembreTaskAccess;