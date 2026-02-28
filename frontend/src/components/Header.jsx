import logo from '../assets/LOGO3.png';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationCenter from './NotificationCenter';
import ChatGlobalWidget from './ChatGlobalWidget';
import UnifiedNotificationCenter from './UnifiedNotificationCenter';
import { useNotifications } from '../context/NotificationContext';



function Header({ onglet, icon, children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { unreadChatCount } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [showChatWidget, setShowChatWidget] = useState(false);
  const [selectedChatUser, setSelectedChatUser] = useState(null);
  const location = useLocation();

  const getPersistentAction = () => {
    const path = location.pathname || '';
    if (path.includes('/clients') || onglet === 'Clients') return { text: 'Nouveau Client', to: '/clients' };
    if (path.includes('/commande') || onglet === 'Commandes') return { text: 'Nouvelle Commande', to: '/commande/étape-1' };
    if (path.includes('/devis') || onglet === 'Devis') return { text: 'Nouveau Devis', to: '/devis' };
    if (path.includes('/facture') || onglet === 'Facture') return { text: 'Nouvelle Facture', to: '/facture' };
    if (path.includes('/catalogue') || onglet === 'Catalogue' || onglet === 'Services') return { text: 'Ajouter Service', to: '/catalogue' };
    return { text: 'Nouveau', to: '/clients' };
  };



  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigateTo = (path, closeMenu = false) => {
    navigate(path);
    if (closeMenu) setIsOpen(false);
  };

  return (
    <div className="flex">
      {/* Sidebar - visible on lg+, fixed position */}
      <aside className="hidden lg:flex lg:flex-col w-64 h-screen bg-gray-50 dark:bg-gray-800 border-r border-primary/5 dark:border-gray-700 p-6 fixed left-0 top-0 z-30 overflow-y-auto text-navy dark:text-white">
        <div className="mb-6 flex items-center gap-3">
          <img src={logo} alt="Logo" className="w-30 h-30 transition-transform duration-300 " />
          <div>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          <button 
            onClick={() => navigateTo('/dashboard')}
            className={`group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 ${location.pathname.includes('/dashboard') ? 'bg-purple-dark text-white' : 'text-navy dark:text-white hover:bg-purple-dark hover:text-white'}`}
          >
            <i className={`ri-dashboard-line ${location.pathname.includes('/dashboard') ? 'text-white' : 'text-black dark:text-white'}`}></i>
            <span>Dashboard</span>
          </button>
          
          <button 
            onClick={() => navigateTo('/clients')}
            className="group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 text-navy dark:text-white hover:bg-purple-dark hover:text-white"
          >
            <i className="ri-user-line text-purple-dark dark:text-white group-hover:text-white"></i>
            <span>Clients</span>
          </button>
          
          <button 
            onClick={() => navigateTo('/commandes')}
            className="group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 text-navy dark:text-white hover:bg-purple-dark hover:text-white"
          >
            <i className="ri-shopping-cart-line text-purple-dark dark:text-white group-hover:text-white"></i>
            <span>Commandes</span>
          </button>
          
          <button 
            onClick={() => navigateTo('/equipe')}
            className="group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 text-navy dark:text-white hover:bg-purple-dark hover:text-white"
          >
            <i className="ri-team-line text-purple-dark dark:text-white group-hover:text-white "></i>
            <span>Équipe</span>
          </button>
          
          <button 
            onClick={() => navigateTo('/catalogue')}
            className="group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 text-navy dark:text-white hover:bg-purple-dark hover:text-white"
          >
            <i className="ri-apps-line text-purple-dark dark:text-white group-hover:text-white"></i>
            <span>Services</span>
          </button>
          
          <button 
            onClick={() => navigateTo('/facture')}
            className="group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 text-navy dark:text-white hover:bg-purple-dark hover:text-white"
          >
            <i className="ri-file-text-line text-purple-dark dark:text-white group-hover:text-white"></i>
            <span>Factures</span>
          </button>
          
          <button 
            onClick={() => navigateTo('/devis')}
            className="group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 text-navy dark:text-white hover:bg-purple-dark hover:text-white"
          >
            <i className="ri-file-list-3-line text-purple-dark dark:text-white group-hover:text-white"></i>
            <span>Devis</span>
          </button>
        </nav>

        <nav className="space-y-1">
          <button 
            onClick={() => navigateTo('/parametre')}
            className="group flex items-center gap-3 w-full p-3 rounded-md text-navy dark:text-white hover:bg-purple-dark hover:text-white transition-all duration-300 hover:scale-105"
          >
            <i className="ri-settings-3-line text-purple-dark dark:text-white group-hover:text-white"></i>
            <span>Paramètre</span>
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full p-3 rounded-md text-red-600 hover:bg-red-100 transition-all duration-300 hover:scale-105"
          >
            <i className="ri-logout-box-r-line"></i>
            <span>Déconnexion</span>
          </button>
        </nav>
      </aside>

      {/* Main top bar + content wrapper */}
      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b border-primary/10 dark:border-gray-700 text-navy dark:text-white">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3">
            <div className="flex items-center gap-4">
              {/* Mobile menu button */}
              <button className="lg:hidden text-2xl text-navy dark:text-white" onClick={() => setIsOpen(!isOpen)}>
                <i className="ri-menu-line"></i>
              </button>

             
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:block">
                <input type="text" align="right" placeholder="Rechercher..." className="px-4 py-2 border rounded-lg w-64 text-sm focus:outline-none bg-white dark:bg-gray-700 text-navy dark:text-white border-gray-300 dark:border-gray-600" />
              </div>

              <div className="flex items-center gap-3">
                {/* Chat Icon - Opens global chat with users list */}
                <button
                  onClick={() => setShowChatWidget(true)}
                  className="relative text-navy dark:text-white hover:text-primary transition-colors hover:scale-110 duration-200"
                  title="Ouvrir le chat"
                >
                  <i className="ri-message-3-line text-xl"></i>
                  {(unreadChatCount > 0) && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {unreadChatCount > 99 ? '99+' : unreadChatCount}
                    </span>
                  )}
                </button>
                
                {/* Unified Notification Icon */}
                <button
                  onClick={() => setShowNotificationCenter(true)}
                  className="relative text-navy dark:text-white hover:text-primary transition-colors"
                >
                  <i className="ri-notification-3-line text-xl"></i>
                </button>
                <button className="text-navy dark:text-white hover:text-primary"><i className="ri-settings-3-line"></i></button>
                <button
                  onClick={toggleDarkMode}
                  className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {darkMode ? '☀️' : '🌙'}
                </button>
                
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary rounded-full flex items-center justify-center text-white transition-transform duration-300 hover:rotate-12 hover:scale-110">{icon}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile sliding nav */}
        {isOpen && (
          <div className="lg:hidden bg-white dark:bg-gray-800 border-b border-primary/10 dark:border-gray-700 text-navy dark:text-white">
            <nav className="flex flex-col p-4 space-y-2">
              <button onClick={() => navigateTo('/dashboard', true)} className={`transition-all duration-300 hover:scale-105 group rounded-xl p-3 text-left ${location.pathname.includes('/dashboard') ? 'bg-purple-dark text-white' : 'text-navy dark:text-white hover:bg-purple-dark hover:text-white'}`}><i className={`ri-dashboard-line mr-2 ${location.pathname.includes('/dashboard') ? 'text-white' : 'text-black dark:text-white'}`}></i>Dashboard</button>
              <button onClick={() => navigateTo('/clients', true)} className="text-navy dark:text-white hover:bg-purple-dark hover:text-white transition-all duration-300 hover:scale-105 group rounded-xl p-3 text-left"><i className="ri-user-line mr-2 text-purple-dark dark:text-white group-hover:text-white"></i>Clients</button>
              <button onClick={() => navigateTo('/commandes', true)} className="text-navy dark:text-white hover:bg-purple-dark hover:text-white transition-all duration-300 hover:scale-105 group rounded-xl p-3 text-left"><i className="ri-shopping-cart-line mr-2 text-purple-dark dark:text-white group-hover:text-white"></i>Commandes</button>
              <button onClick={() => navigateTo('/equipe', true)} className="text-navy dark:text-white hover:bg-purple-dark hover:text-white transition-all duration-300 hover:scale-105 group rounded-xl p-3 text-left"><i className="ri-team-line mr-2 text-purple-dark dark:text-white group-hover:text-white"></i>Équipe</button>
              <button onClick={() => navigateTo('/catalogue', true)} className="text-navy dark:text-white hover:bg-purple-dark hover:text-white transition-all duration-300 hover:scale-105 group rounded-xl p-3 text-left"><i className="ri-apps-line mr-2 text-purple-dark dark:text-white group-hover:text-white"></i>Services</button>
              <button onClick={() => navigateTo('/facture', true)} className="text-navy dark:text-white hover:bg-purple-dark hover:text-white transition-all duration-300 hover:scale-105 group rounded-xl p-3 text-left"><i className="ri-file-text-line mr-2 text-purple-dark dark:text-white group-hover:text-white"></i>Factures</button>
              <button onClick={() => navigateTo('/devis', true)} className="text-navy dark:text-white hover:bg-purple-dark hover:text-white transition-all duration-300 hover:scale-105 group rounded-xl p-3 text-left"><i className="ri-file-list-3-line mr-2 text-purple-dark dark:text-white group-hover:text-white"></i>Devis</button>
            </nav>
          </div>
        )}

        {/* Page content passed from pages (render only if provided) */}
        {children && (
          <main className="px-6 py-8 bg-white dark:bg-gray-900 min-h-screen text-navy dark:text-white">
            {children}
          </main>
        )}
        
        {showNotificationCenter && (
          <UnifiedNotificationCenter 
            onClose={() => setShowNotificationCenter(false)}
            onOpenChatWithUser={(user) => {
              setSelectedChatUser(user);
              setShowChatWidget(true);
              setShowNotificationCenter(false);
            }}
          />
        )}
        
        {showChatWidget && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-2xl h-[80vh] flex flex-col">
              <ChatGlobalWidget 
                onClose={() => {
                  setShowChatWidget(false);
                  setSelectedChatUser(null);
                }}
                selectedUser={selectedChatUser}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Header;

