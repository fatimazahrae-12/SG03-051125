import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/LOGO3.png';
import DashboardCharts from './DashboardCharts';
import { authFetch } from '../utils/authFetch';
import SmartAlerts from './SmartAlerts';
import UserRecommendations from './UserRecommendations';
import ActionTimeline from './ActionTimeline';
import IntelligentSearch from './IntelligentSearch';
import ExportDashboard from './ExportDashboard';
import WhatIfSimulator from './WhatIfSimulator';
import RoleBasedAccess from './RoleBasedAccess';
import { t } from '../i18n';

// Mock real-time data
const initialKPIData = {
  totalRevenue: 245680,
  activeClients: 142,
  pendingOrders: 23,
  monthlyGrowth: 12,
  performance: 94,
  conversionRate: 23,
  avgOrderValue: 8500,
  clientRetention: 85
};

const SmartDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dashboardRef = useRef(null);
  const [darkMode, setDarkMode] = useState(false);
  const [kpiData, setKpiData] = useState(initialKPIData);
  const [kpiLoading, setKpiLoading] = useState(true);
  const [kpiError, setKpiError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [layoutMode, setLayoutMode] = useState('grid'); // grid, compact, expanded
  const [notifications, setNotifications] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationStats, setRecommendationStats] = useState({
    totalRecs: 0,
    activeRecs: 0,
    highPriority: 0,
    recentClients: 0,
    pendingTasks: 0,
    totalTasksCompleted: 0,
    lastLoginHours: 0
  });
  const [timeline, setTimeline] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Pull real KPI data from the API
  useEffect(() => {
    let isMounted = true;

    const safeJson = async (res) => {
      try {
        return res ? await res.json() : [];
      } catch {
        return [];
      }
    };

    const parseDate = (value) => {
      const d = value ? new Date(value) : null;
      return d instanceof Date && !isNaN(d) ? d : null;
    };

    const loadKpis = async () => {
      setKpiLoading(true);
      setKpiError(null);

      try {
        const [facturesRes, clientsRes, commandesRes, devisRes] = await Promise.all([
          authFetch('http://localhost:5000/api/factures', {}, logout),
          authFetch('http://localhost:5000/api/clients', {}, logout),
          authFetch('http://localhost:5000/api/commandes', {}, logout),
          authFetch('http://localhost:5000/api/devis', {}, logout)
        ]);

        const [factures, clients, commandes, devis] = await Promise.all([
          safeJson(facturesRes),
          safeJson(clientsRes),
          safeJson(commandesRes),
          safeJson(devisRes)
        ]);

        const totalRevenue = factures.reduce(
          (sum, facture) => sum + (Number(facture?.calculs?.priceTTC) || 0),
          0
        );

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

        const monthlySum = (year, month) =>
          factures.reduce((sum, facture) => {
            const d = parseDate(facture?.createdAt || facture?.dateFacture || facture?.date);
            if (d && d.getMonth() === month && d.getFullYear() === year) {
              return sum + (Number(facture?.calculs?.priceTTC) || 0);
            }
            return sum;
          }, 0);

        const currentMonthRevenue = monthlySum(currentYear, currentMonth);
        const previousMonthRevenue = monthlySum(previousYear, previousMonth);
        const monthlyGrowth =
          previousMonthRevenue === 0
            ? currentMonthRevenue > 0
              ? 100
              : 0
            : ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100;

        const pendingOrders = commandes.filter((commande) => {
          const status = (commande?.statusCom || commande?.status || '').toLowerCase();
          return ['en attente', 'en cours', 'pending', 'bloqué', 'bloque'].includes(status);
        }).length;

        const completedOrders = commandes.filter((commande) => {
          const status = (commande?.statusCom || commande?.status || '').toLowerCase();
          return ['terminé', 'termine', 'completed', 'livré', 'livree'].includes(status);
        }).length;

        const performance = commandes.length
          ? Math.round((completedOrders / commandes.length) * 100)
          : 0;

        const conversionRate = (() => {
          const totalQuotes = devis.length;
          const totalOrders = commandes.length;
          const denominator = totalQuotes + totalOrders;
          if (denominator === 0) return 0;
          return Math.round((totalOrders / denominator) * 100);
        })();

        const avgOrderValue = commandes.length
          ? Math.round(totalRevenue / commandes.length)
          : factures.length
          ? Math.round(totalRevenue / factures.length)
          : 0;

        const orderCountByClient = commandes.reduce((acc, commande) => {
          const clientId =
            commande?.idClient || commande?.clientId || commande?.client?._id || commande?.client?._idClient;
          if (!clientId) return acc;
          acc[clientId] = (acc[clientId] || 0) + 1;
          return acc;
        }, {});

        const returningClients = Object.values(orderCountByClient).filter((count) => count > 1).length;
        const clientRetention = clients.length
          ? Math.round((returningClients / clients.length) * 100)
          : 0;

        if (!isMounted) return;

        setKpiData({
          totalRevenue: Math.round(totalRevenue),
          activeClients: clients.length,
          pendingOrders,
          monthlyGrowth: Math.round(monthlyGrowth),
          performance,
          conversionRate,
          avgOrderValue,
          clientRetention
        });

        // Build lightweight alerts from fetched data (show recent/pending items)
        try {
          const recentNotifications = [];

          // Pending orders -> critical alerts (most recent first, limit 3)
          const pendingItems = commandes
            .filter((commande) => {
              const status = (commande?.statusCom || commande?.status || '').toLowerCase();
              return ['en attente', 'en cours', 'pending', 'bloqué', 'bloque'].includes(status);
            })
            .sort((a, b) => {
              const da = parseDate(a.dateCommande || a.createdAt || a.date) || new Date(0);
              const db = parseDate(b.dateCommande || b.createdAt || b.date) || new Date(0);
              return db - da;
            })
            .slice(0, 3)
            .map((c, idx) => {
              const id = c.idCommande || c._id || c.id || `unknown-${idx}`;
              const statusText = c.statusCom || c.status || 'En attente';
              const client = c.clientName || c.client || c.clientCompany || 'Client Inconnu';
              return {
                id: `order-${id}`,
                type: 'critical',
                category: 'order',
                title: `Commande ${id}`,
                message: `Client: ${client} — Statut: ${statusText}`,
                timestamp: parseDate(c.dateCommande || c.createdAt || c.date) || new Date(),
                priority: 'high',
                actions: ['Mark as Read', 'View Order'],
                read: false
              };
            });

          recentNotifications.push(...pendingItems);

          // Recent clients (added in last 7 days) -> info alerts (limit 3)
          const recentClients = clients
            .filter((cl) => {
              const d = parseDate(cl.createdAt || cl.date || cl.registeredAt);
              if (!d) return false;
              const days = (new Date() - d) / (1000 * 60 * 60 * 24);
              return days <= 7;
            })
            .slice(0, 3)
            .map((cl, idx) => ({
              id: `client-${cl._id || cl.id || idx}`,
              type: 'info',
              category: 'client',
              title: cl.name || cl.raisonSociale || 'New Client',
              message: 'Nouveau client enregistré',
              timestamp: parseDate(cl.createdAt || cl.date) || new Date(),
              priority: 'low',
              actions: ['View Client'],
              read: false
            }));

          recentNotifications.push(...recentClients);

          // Add an insight alert about monthly growth when relevant
          if (Math.abs(monthlyGrowth) >= 10) {
            recentNotifications.unshift({
              id: 'insight-monthly-growth',
              type: 'insight',
              category: 'analytics',
              title: 'Monthly Growth Alert',
              message: `Revenue change: ${Math.round(monthlyGrowth)}% vs previous month`,
              timestamp: new Date(),
              priority: 'medium',
              actions: ['View Report'],
              read: false
            });
          }

          if (isMounted) setNotifications(recentNotifications);
        
        // Build personalized recommendations
        try {
          const recs = [];

          // Recommend follow-up for pending commandes
          const pendingForRec = commandes
            .filter((c) => {
              const s = (c?.statusCom || c?.status || '').toLowerCase();
              return ['en attente', 'en cours', 'pending', 'bloqué', 'bloque'].includes(s);
            })
            .slice(0, 5);

          pendingForRec.forEach((c, idx) => {
            const id = c.idCommande || c._id || `pending-${idx}`;
            recs.push({
              id: `rec-order-${id}`,
              type: 'order',
              title: `Follow up: ${id}`,
              description: `Order for ${c.clientName || 'Client Inconnu'} is ${c.statusCom || c.status || 'En attente'}`,
              action: 'View Order',
              priority: 'high',
              confidence: 88,
              reason: 'Order pending — consider contacting client'
            });
          });

          // Recommend reviewing recent quotes (devis) older than 3 days
          const threeDays = 1000 * 60 * 60 * 24 * 3;
          const now = Date.now();
          const oldDevis = devis.filter(d => {
            const dDate = new Date(d.createdAt || d.date || d.dateDevis || Date.now());
            return now - dDate.getTime() > threeDays;
          }).slice(0, 3);

          oldDevis.forEach((d, i) => {
            recs.push({
              id: `rec-devis-${d._id || d.id || i}`,
              type: 'report',
              title: `Review Quote`,
              description: `Quote may need updating or follow-up`,
              action: 'Review Quote',
              priority: 'medium',
              confidence: 72,
              reason: 'Outstanding quote older than 3 days'
            });
          });

          // Recommend contacting new clients who haven't placed orders yet
          const clientIdsWithOrders = new Set(commandes.map(c => c.idClient || c.clientId));
          const potentialClients = clients.filter(cl => !clientIdsWithOrders.has(cl._id || cl.id)).slice(0, 3);
          potentialClients.forEach((cl, i) => {
            recs.push({
              id: `rec-client-${cl._id || cl.id || i}`,
              type: 'client',
              title: `Reach out: ${cl.name || cl.entreprise || 'Client'}`,
              description: `New client may need onboarding or a welcome call`,
              action: 'Contact Client',
              priority: 'medium',
              confidence: 70,
              reason: 'New client without orders'
            });
          });

          if (isMounted) setRecommendations(recs);

          // compute recommendation stats
          try {
            const totalRecs = recs.length;
            const activeRecs = recs.length;
            const highPriority = recs.filter(r => r.priority === 'high').length;

            const recentClientsCount = clients.filter((cl) => {
              const d = parseDate(cl.createdAt || cl.date || cl.registeredAt);
              if (!d) return false;
              const days = (new Date() - d) / (1000 * 60 * 60 * 24);
              return days <= 7;
            }).length;

            // derive task counts from commande.services statuses
            const pendingStatuses = ['en attente', 'en cours', 'pending', 'bloqué', 'bloque'];
            const completedStatuses = ['terminé', 'termine', 'completed', 'livré', 'livree'];

            let pendingTasksCount = 0;
            let completedTasksCount = 0;
            commandes.forEach((c) => {
              if (Array.isArray(c.services)) {
                c.services.forEach((s) => {
                  const st = (s.status || s.globalStatus || '').toString().toLowerCase();
                  if (pendingStatuses.includes(st)) pendingTasksCount++;
                  if (completedStatuses.includes(st)) completedTasksCount++;
                });
              }
            });

            const lastLoginHours = user && user.lastLogin ? Math.floor((Date.now() - new Date(user.lastLogin)) / (1000 * 60 * 60)) : 2;

            if (isMounted) setRecommendationStats({
              totalRecs,
              activeRecs,
              highPriority,
              recentClients: recentClientsCount,
              pendingTasks: pendingTasksCount,
              totalTasksCompleted: completedTasksCount,
              lastLoginHours
            });
          } catch (e) {
            console.warn('Could not compute recommendation stats', e);
          }

        // Build action history (timeline) from recent commandes, factures, and devis
        try {
          const entries = [];

          // Commandes (orders)
          const commandesSorted = [...commandes].sort((a, b) => {
            const da = parseDate(a.dateCommande || a.createdAt || a.date) || new Date(0);
            const db = parseDate(b.dateCommande || b.createdAt || b.date) || new Date(0);
            return db - da;
          }).slice(0, 8);

          commandesSorted.forEach((c, i) => {
            const id = c.idCommande || c._id || c.id || `cmd-${i}`;
            const statusText = c.statusCom || c.status || 'En attente';
            const user = (c.updatedBy && c.updatedBy.name) || (c.user && c.user.name) || 'System';
            const ts = parseDate(c.dateCommande || c.createdAt || c.date) || new Date();
            const status = /en cours|en attente|pending|bloqu/i.test(statusText) ? 'warning' : 'success';

            entries.push({
              id: `cmd-${id}`,
              action: 'Commande',
              category: 'order',
              item: `Commande ${id}`,
              description: `Client: ${c.clientName || c.clientCompany || 'Client Inconnu'} — ${statusText}`,
              user,
              timestamp: ts,
              status,
              details: {
                priceTotal: c.priceTotal || '-',
                services: (Array.isArray(c.services) && c.services.length) ? c.services.map(s => s.serviceName).join(', ') : '-'
              }
            });
          });

          // Factures (invoices)
          const facturesSorted = [...factures].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
          facturesSorted.forEach((f, i) => {
            const id = f._id || f.id || `fact-${i}`;
            const ts = parseDate(f.createdAt || f.dateFacture || f.date) || new Date();
            const user = (f.createdBy && f.createdBy.name) || 'System';
            entries.push({
              id: `fact-${id}`,
              action: 'Facture',
              category: 'invoice',
              item: `Facture ${id}`,
              description: `Montant: ${f.calculs ? f.calculs.priceTTC : f.priceTotal || 0} DH`,
              user,
              timestamp: ts,
              status: 'success',
              details: { reference: id }
            });
          });

          // Devis (quotes)
          const devisSorted = [...devis].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)).slice(0, 5);
          devisSorted.forEach((d, i) => {
            const id = d._id || d.id || `devis-${i}`;
            const ts = parseDate(d.createdAt || d.date) || new Date();
            entries.push({
              id: `devis-${id}`,
              action: 'Devis',
              category: 'quote',
              item: `Devis ${id}`,
              description: `Quote for ${d.clientName || d.clientCompany || 'Client'}`,
              user: (d.createdBy && d.createdBy.name) || 'System',
              timestamp: ts,
              status: 'info',
              details: { total: d.total || d.price || '-' }
            });
          });

          // Sort entries by timestamp desc and limit
          const sortedEntries = entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 12);
          if (isMounted) setTimeline(sortedEntries);
        } catch (e) {
          console.warn('Could not build timeline', e);
        }
        } catch (e) {
          console.warn('Could not build recommendations', e);
        }
        } catch (e) {
          console.warn('Could not build notifications from data', e);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        if (isMounted) {
          setKpiError('Impossible de charger les indicateurs en temps réel.');
        }
      } finally {
        if (isMounted) setKpiLoading(false);
      }
    };

    loadKpis();
    const refreshInterval = setInterval(loadKpis, 120000); // refresh every 2 minutes

    return () => {
      isMounted = false;
      clearInterval(refreshInterval);
    };
  }, [logout]);

  // Keep clock in sync without touching KPI data
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-FR').format(value) + ' DH';
  };

  const getTimeOfDayGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return t('greeting.morning');
    if (hour < 18) return t('greeting.afternoon');
    return t('greeting.evening');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigateTo = (path) => {
    navigate(path);
    if (isMobile) setMobileMenuOpen(false);
  };

  // Handle responsive design
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Theme handling
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Notifications are generated from real API data inside loadKpis (set below)

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <RoleBasedAccess allowedRoles={['admin', 'manager']} user={user}>
      <div className="flex">
        {/* Fixed Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 h-screen bg-gray-50 dark:bg-gray-800 border-r border-primary/5 dark:border-gray-700 p-6 fixed left-0 top-0 z-30 overflow-y-auto">
          <div className="mb-6 flex items-center gap-3">
            <img src={logo} alt="Logo" className="w-50 h-50 transition-transform duration-300" />
            <div>
              <h2 className="text-lg font-bold text-navy dark:text-white"></h2>
            </div>
          </div>

          <nav className="space-y-1 flex-1">
            <button 
              onClick={() => navigateTo('/dashboard')}
              className="group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 hover:scale-105 bg-purple-dark text-white"
            >
              <i className="ri-dashboard-line text-white"></i>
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
              <i className="ri-team-line text-purple-dark dark:text-white group-hover:text-white"></i>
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

        {/* Main Content Area */}
        <div className="flex-1 lg:ml-64">
          <div 
            ref={dashboardRef}
            className={`min-h-screen transition-colors duration-300 ${
              darkMode 
                ? 'bg-gray-900 text-white' 
                : 'bg-gray-50 text-gray-900'
            }`}
          >
            {/* Header */}
            <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${
              darkMode 
                ? 'bg-gray-900/80 border-gray-700' 
                : 'bg-white/80 border-gray-200'
            } text-gray-900 dark:text-white`}>
              <div className="px-4 sm:px-6 py-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-main to-purple-dark bg-clip-text text-transparent">
                      {t('header.title')}
                    </h1>
                    <p className="text-sm sm:text-base mt-1 text-gray-600 dark:text-white">
                      {getTimeOfDayGreeting()}, {user?.name || 'User'} • {currentTime.toLocaleString()}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {/* Search */}
                    <div className="hidden md:block w-64">
                      <IntelligentSearch />
                    </div>
                    
                    {/* Layout Controls */}
                    <div className="flex items-center gap-2 bg-white/10 dark:bg-gray-800/50 rounded-lg p-1">
                      {['grid', 'compact', 'expanded'].map((mode) => (
                        <button
                          key={mode}
                          onClick={() => setLayoutMode(mode)}
                          className={`p-2 rounded-md transition-all ${
                            layoutMode === mode
                              ? 'bg-purple-main text-white shadow-md'
                              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                          title={`Switch to ${mode} view`}
                        >
                          {mode === 'grid' && <i className="ri-layout-grid-line"></i>}
                          {mode === 'compact' && <i className="ri-layout-column-line"></i>}
                          {mode === 'expanded' && <i className="ri-layout-row-line"></i>}
                        </button>
                      ))}
                    </div>
                    
                    {/* Theme Toggle */}
                    <button
                      onClick={toggleDarkMode}
                      className={`p-2 rounded-lg transition-all ${
                        darkMode
                          ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-300'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                      }`}
                      title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    >
                      {darkMode ? '☀️' : '🌙'}
                    </button>
                    
                    {/* Export */}
                    <ExportDashboard 
                      dashboardRef={dashboardRef}
                      kpiData={kpiData}
                      alerts={notifications}
                    />
                  </div>
                </div>
                
                {/* Mobile Search */}
                <div className="mt-3 md:hidden">
                  <IntelligentSearch />
                </div>
              </div>
            </header>

            {/* Main Dashboard Content */}
            <main className="p-4 sm:p-6">
              {kpiError && (
                <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm sm:text-base">
                  {kpiError}
                </div>
              )}

              {/* KPI Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className={`rounded-2xl p-5 sm:p-6 shadow-lg transition-all hover:shadow-xl ${
                  darkMode ? 'bg-gray-800' : 'bg-white'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm sm:text-base font-medium ${
                        darkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>{t('kpi.totalRevenue')}</p>
                      <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-1">
                        {kpiLoading ? 'Chargement...' : formatCurrency(kpiData.totalRevenue)}
                      </p>
                      <div className="flex items-center mt-2 text-sm">
                        <span className="text-green-500">↗</span>
                        <span className="ml-1 text-green-600">
                          {kpiLoading ? '--' : `+${kpiData.monthlyGrowth}%`}
                        </span>
                        <span className={`ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {t('kpi.thisMonth')}
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
                      <i className="ri-money-dollar-circle-line text-2xl text-green-600"></i>
                    </div>
                  </div>
                </div>

                <div className={`rounded-2xl p-5 sm:p-6 shadow-lg transition-all hover:shadow-xl ${
                  darkMode ? 'bg-gray-800' : 'bg-white'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm sm:text-base font-medium ${
                        darkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>{t('kpi.activeClients')}</p>
                      <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-1">
                        {kpiLoading ? '--' : kpiData.activeClients}
                      </p>
                      <div className="flex items-center mt-2 text-sm">
                        <span className="text-blue-500">↗</span>
                        <span className="ml-1 text-blue-600">+12</span>
                        <span className={`ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          new this week
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                      <i className="ri-user-line text-2xl text-blue-600"></i>
                    </div>
                  </div>
                </div>

                <div className={`rounded-2xl p-5 sm:p-6 shadow-lg transition-all hover:shadow-xl ${
                  darkMode ? 'bg-gray-800' : 'bg-white'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm sm:text-base font-medium ${
                        darkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>{t('kpi.pendingOrders')}</p>
                      <p className="text-2xl sm:text-3xl font-bold text-orange-600 mt-1">
                        {kpiLoading ? '--' : kpiData.pendingOrders}
                      </p>
                      <div className="flex items-center mt-2 text-sm">
                        <span className="text-orange-500">⚠️</span>
                        <span className="ml-1 text-orange-600">Requires attention</span>
                      </div>
                    </div>
                    <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-xl">
                      <i className="ri-shopping-cart-line text-2xl text-orange-600"></i>
                    </div>
                  </div>
                </div>

                <div className={`rounded-2xl p-5 sm:p-6 shadow-lg transition-all hover:shadow-xl ${
                  darkMode ? 'bg-gray-800' : 'bg-white'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm sm:text-base font-medium ${
                        darkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>{t('kpi.performance')}</p>
                      <p className="text-2xl sm:text-3xl font-bold text-purple-main mt-1">
                        {kpiLoading ? '--' : `${kpiData.performance}%`}
                      </p>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-3">
                        <div 
                          className="bg-gradient-to-r from-purple-main to-purple-dark h-2 rounded-full transition-all duration-500"
                          style={{ width: `${kpiLoading ? 0 : kpiData.performance}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                      <i className="ri-bar-chart-line text-2xl text-purple-main"></i>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Dashboard Grid */}
              <div className={`grid ${
                layoutMode === 'grid' ? 'grid-cols-1 lg:grid-cols-3' :
                layoutMode === 'compact' ? 'grid-cols-1' :
                'grid-cols-1 xl:grid-cols-2'
              } gap-6`}>
                {/* Charts Section */}
                <div className={`${
                  layoutMode === 'expanded' ? 'xl:col-span-2' : ''
                }`}>
                  <DashboardCharts />
                </div>

                {/* Alerts & Notifications */}
                <div>
                  <SmartAlerts alerts={notifications} />
                </div>

                {/* Recommendations */}
                <div>
                  <UserRecommendations recommendations={recommendations} stats={recommendationStats} />
                </div>

                {/* Action Timeline */}
                <div className={layoutMode === 'grid' ? '' : 'lg:col-span-2'}>
                  <ActionTimeline timeline={timeline} />
                </div>

                {/* What-If Simulator */}
                <div className={layoutMode === 'compact' ? 'lg:col-span-2' : ''}>
                  <WhatIfSimulator />
                </div>
              </div>
            </main>

            {/* Floating Action Button for Quick Access */}
            <button className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-main to-purple-dark rounded-full shadow-lg flex items-center justify-center text-white hover:from-purple-dark hover:to-purple-dark transition-all z-30 group">
              <i className="ri-add-line text-xl group-hover:rotate-90 transition-transform"></i>
              <div className={`absolute bottom-16 right-0 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-3 ${
                darkMode ? 'border border-gray-700' : 'border border-gray-200'
              } opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto`}>
                <div className="space-y-2">
                  <button className="w-full text-left p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm">
                    <i className="ri-add-line mr-2"></i>New Order
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm">
                    <i className="ri-user-add-line mr-2"></i>Add Client
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm">
                    <i className="ri-file-add-line mr-2"></i>Create Quote
                  </button>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </RoleBasedAccess>
  );
};

export default SmartDashboard;
