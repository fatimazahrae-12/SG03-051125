import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function HomePage() {
  const [isVisible, setIsVisible] = useState(false);
  const [animateIcons, setAnimateIcons] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  useEffect(() => {
    setIsVisible(true);
    const timer = setTimeout(() => setAnimateIcons(true), 300);

    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const services = [
    { id: 1, name: 'Design Graphique', image: '/icons/design.svg', description: 'Logos, brochures, affiches et identité visuelle', color: 'from-purple-main to-pink-500' },
    { id: 2, name: 'Développement Web', image: '/icons/web.svg', description: 'Sites web, applications et solutions digitales', color: 'from-blue-500 to-cyan-500' },
    { id: 3, name: 'Vidéo & Animation', image: '/icons/video.svg', description: 'Productions vidéo et animations 2D/3D', color: 'from-green-500 to-teal-500' },
    { id: 4, name: 'Marketing Digital', image: '/icons/marketing.svg', description: 'Stratégies digitales et campagnes publicitaires', color: 'from-yellow-500 to-orange-500' },
    { id: 5, name: 'Modélisation 3D', image: '/icons/3d.svg', description: 'Maquettes 3D et visualisations architecturales', color: 'from-red-500 to-rose-500' },
    { id: 6, name: 'Impression', image: '/icons/print.svg', description: 'Impressions haute qualité et signalétique', color: 'from-indigo-500 to-purple-main' },
    { id: 7, name: 'SEO & Référencement', image: '/icons/seo.svg', description: 'Optimisation pour moteurs de recherche', color: 'from-green-400 to-green-600' },
    { id: 8, name: 'Photographie', image: '/icons/photo.svg', description: 'Photos professionnelles et retouches', color: 'from-pink-400 to-pink-600' },
    { id: 9, name: 'Applications Mobiles', image: '/icons/mobile.svg', description: 'Apps Android & iOS performantes', color: 'from-blue-400 to-blue-600' },
  ];

  const handleLogin = () => navigate('/login');

  if (currentUser) {
    if (currentUser.role === 'admin') navigate('/');
    else if (currentUser.role === 'membre') navigate('/equipe');
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-48 -right-48 w-96 h-96 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl animate-pulse" style={{ transform: `translateY(${scrollY * 0.1}px)` }}></div>
        <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-gradient-to-tr from-secondary/10 to-primary/10 rounded-full blur-3xl animate-pulse" style={{ transform: `translateY(${scrollY * -0.1}px)` }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-bounce"></div>

        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 animate-bounce"
            style={{
              width: `${Math.random() * 20 + 5}px`,
              height: `${Math.random() * 20 + 5}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 3 + 2}s`,
            }}
          ></div>
        ))}
      </div>

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 p-6 flex justify-end">
        <button
          onClick={handleLogin}
          className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden group"
        >
          <span className="relative z-10">Se Connecter</span>
          <div className="absolute inset-0 bg-gradient-to-r from-secondary to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </button>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative z-10 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-slate-800 mb-6 leading-tight">
          Excellence en <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Création</span>
        </h1>
        <p className="text-xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed">
          Découvrez nos services de qualité supérieure dans le design, développement web, marketing digital et bien plus encore.
        </p>
      </section>

      {/* Rotating Images Gallery */}
      <section className="pb-12 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-800 mb-16">Nos Créations Animées</h2>
          <div className="flex flex-wrap justify-center gap-12">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i}
                className="w-32 h-32 flex items-center justify-center relative"
                style={{
                  animation: `spin ${20 + i * 5}s linear infinite`,
                  transform: `rotate(${scrollY * 0.1 * (i % 2 === 0 ? 1 : -1)}deg)`
                }}
              >
                <img 
                  src={services[i % services.length].image} 
                  alt={services[i % services.length].name}
                  className="w-24 h-24 object-contain"
                  style={{
                    animation: `bounce ${1.5 + i * 0.2}s ease-in-out infinite`,
                    filter: `hue-rotate(${i * 60}deg)`
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="pb-20 px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div
              key={service.id}
              className={`group relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 hover:scale-105 ${animateIcons ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
              style={{ transitionDelay: `${index * 150}ms`, transform: `translateY(${scrollY * -0.05}px)` }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-500`}></div>

              <div className="relative z-10 flex flex-col items-center">
                <div className="w-24 h-24 mb-6 relative">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-contain transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500 ease-out"
                  />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-3 text-center group-hover:text-primary transition-colors duration-300">{service.name}</h3>
                <p className="text-slate-600 text-center leading-relaxed">{service.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-slate-500 relative z-10">
        <p>© 2024 VioletVision. Tous droits réservés.</p>
      </footer>
    </div>
  );
}

export default HomePage;
