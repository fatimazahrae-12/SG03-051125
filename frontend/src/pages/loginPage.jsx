import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/facture-logo.png';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, login: authLogin, logout, loading: authLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    // If user is already logged in, redirect to appropriate page
    if (user) {
      if (user.role === 'admin') {
        navigate('/dashboard');
      } else if (user.role === 'membre') {
        navigate(`/tasks/${user.memberId}`);
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Using authFetch to handle the request properly
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      // Read response text first to handle both success and error cases
      const responseText = await response.text();
      
      // Check if the response is actually JSON before parsing
      if (!responseText.trim()) {
        throw new Error('Réponse vide du serveur');
      }
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Erreur de parsing JSON:', responseText.substring(0, 100));
        throw new Error(`Réponse serveur invalide - impossible de parser le JSON: ${responseText.substring(0, 100)}`);
      }

      if (!response.ok) {
        throw new Error(data.message || `Erreur serveur: ${response.status}`);
      }

      if (!data.token) {
        throw new Error(data.message || 'Aucun token reçu du serveur');
      }
      
      // Validate that the token is a proper JWT format
      if (typeof data.token !== 'string' || !data.token.includes('.')) {
        console.error('Token invalide reçu:', data.token);
        throw new Error('Token reçu invalide');
      }
      
      // Split the token to check its parts
      const tokenParts = data.token.split('.');
      if (tokenParts.length !== 3) {
        throw new Error('Format de token JWT invalide');
      }
      
      // Check if the payload part is valid Base64 encoded JSON
      try {
        const payload = atob(tokenParts[1]);
        JSON.parse(payload);
      } catch (decodeError) {
        console.error('Erreur de décodage du token:', decodeError);
        throw new Error('Le token reçu est corrompu');
      }

      // Login successful, store token and update auth context
      authLogin(data.token);
      
      // Redirect based on user role
      const tokenPayload = JSON.parse(atob(data.token.split('.')[1]));
      if (tokenPayload.role === 'admin') {
        navigate('/dashboard');
      } else if (tokenPayload.role === 'membre') {
        navigate(`/tasks/${tokenPayload.memberId}`);
      }
    } catch (err) {
      setError(err.message || 'Erreur de connexion');
      setIsLoading(false);
    }
  };

  // Service data for background decoration
  const services = [
    { icon: '🎨', name: 'Design Graphique', x: '10%', y: '20%' },
    { icon: '💻', name: 'Développement Web', x: '80%', y: '15%' },
    { icon: '🎬', name: 'Vidéo & Animation', x: '25%', y: '70%' },
    { icon: '📢', name: 'Marketing Digital', x: '70%', y: '80%' },
    { icon: '🏠', name: 'Modélisation 3D', x: '5%', y: '50%' },
    { icon: '🖨️', name: 'Impression', x: '90%', y: '40%' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Animated Background Services */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-slate-200">
        {services.map((service, index) => (
          <div
            key={index}
            className="absolute text-6xl opacity-10 animate-pulse"
            style={{
              left: service.x,
              top: service.y,
              animationDelay: `${index * 0.5}s`,
              animationDuration: '3s'
            }}
          >
            {service.icon}
          </div>
        ))}
        
        {/* Floating gradient circles */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-gradient-to-r from-secondary/20 to-primary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Login Form Container */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-white/20">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="mx-auto mb-4">
              <img src={logo} alt="VioletVision Logo" className="h-16 mx-auto" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">VioletVision</h1>
            <p className="text-slate-600 mt-2">Connectez-vous à votre compte</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all duration-200"
                placeholder="votre@email.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all duration-200"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? 'Connexion...' : 'Se Connecter'}
            </button>
          </form>

          {/* Back to Home */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-primary hover:text-secondary font-medium text-sm transition-colors duration-200"
            >
              ← Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;