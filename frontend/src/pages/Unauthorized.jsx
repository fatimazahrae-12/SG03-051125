import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getInitiales } from '../utils';
import { useAuth } from '../context/AuthContext';

function Unauthorized() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoBack = () => {
    if (user?.role === 'membre') {
      // Redirect member to their tasks page
      navigate(`/tasks/${user?.memberId}`);
    } else {
      // Redirect others to login
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {user && (
        <Header onglet="Non Autorisé" icon={getInitiales(user?.name || 'User')} />
      )}
      <main className="px-6 py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="ri-error-warning-line text-3xl text-red-600"></i>
          </div>
          
          <h1 className="text-2xl font-bold text-navy mb-4">Accès Non Autorisé</h1>
          <p className="text-gray-600 mb-8">
            Vous n'avez pas les permissions nécessaires pour accéder à cette page.
            Votre rôle "{user?.role}" ne permet pas d'accéder à ce contenu.
          </p>
          
          <button
            onClick={handleGoBack}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-secondary transition-colors"
          >
            Retour à la page sécurisée
          </button>
        </div>
      </main>
    </div>
  );
}

export default Unauthorized;