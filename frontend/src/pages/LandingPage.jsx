import React, { useState, useEffect } from 'react';
import Header from '../components/Header.jsx';
import HeroSlider from '../components/HeroSlider.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authFetch } from '../utils/authFetch';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

function LandingPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({
    revenue: 0,
    newClients: 0,
    activeOrders: 0,
    negotiatedQuotes: 0
  });

  const [loading, setLoading] = useState(true);
  const [collaborators, setCollaborators] = useState([]);
  
  const revenueData = [
    { month: 'Jan', revenue: 120000 },
    { month: 'Fév', revenue: 190000 },
    { month: 'Mar', revenue: 150000 },
    { month: 'Avr', revenue: 180000 },
    { month: 'Mai', revenue: 160000 },
    { month: 'Jun', revenue: 210000 },
    { month: 'Jul', revenue: 170000 },
    { month: 'Aoû', revenue: 220000 },
    { month: 'Sep', revenue: 190000 },
    { month: 'Oct', revenue: 180000 },
    { month: 'Nov', revenue: 200000 },
    { month: 'Déc', revenue: 230000 },
  ];
  
  const [ordersQuotesData, setOrdersQuotesData] = useState([
    { name: 'Commandes', value: 72 },
    { name: 'Devis', value: 12 },
  ]);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        // Fetch revenue (turnover) - sum of all paid invoices
        const revenueResponse = await authFetch('http://localhost:5000/api/factures', {}, logout);
        const factures = revenueResponse ? await revenueResponse.json() : [];
        const totalRevenue = factures.reduce((sum, facture) => sum + (facture.calculs?.priceTTC || 0), 0);
        
        // Fetch new clients this month
        const clientsResponse = await authFetch('http://localhost:5000/api/clients', {}, logout);
        const clients = clientsResponse ? await clientsResponse.json() : [];
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const newClientsThisMonth = clients.filter(client => {
          const clientDate = new Date(client.createdAt);
          return clientDate.getMonth() === currentMonth && clientDate.getFullYear() === currentYear;
        }).length;
        
        // Fetch active orders
        const ordersResponse = await authFetch('http://localhost:5000/api/commandes', {}, logout);
        const orders = ordersResponse ? await ordersResponse.json() : [];
        const activeOrders = orders.filter(order => order.status !== 'completed' && order.status !== 'cancelled').length;
        
        // Fetch quotes
        const quotesResponse = await authFetch('http://localhost:5000/api/devis', {}, logout);
        const quotes = quotesResponse ? await quotesResponse.json() : [];
        const today = new Date();
        const quotesToday = quotes.filter(quote => {
          const quoteDate = new Date(quote.createdAt);
          return quoteDate.getDate() === today.getDate() && 
                 quoteDate.getMonth() === today.getMonth() && 
                 quoteDate.getFullYear() === today.getFullYear();
        }).length;
        
        // Set metrics
        setMetrics({
          revenue: totalRevenue,
          newClients: newClientsThisMonth,
          activeOrders: activeOrders,
          negotiatedQuotes: quotesToday
        });
        
        // Update chart data
        setOrdersQuotesData([
          { name: 'Commandes', value: activeOrders },
          { name: 'Devis', value: quotesToday },
        ]);
        
        // Fetch collaborators
        const membersResponse = await authFetch('http://localhost:5000/api/membres', {}, logout);
        const members = membersResponse ? await membersResponse.json() : [];
        
        // Format collaborators with actual status from the system
        const formattedCollaborators = members
          .filter(member => member && member._id) // Filter out undefined/null members
          .map((member) => ({
            id: member._id,
            name: member.name || 'Collaborateur Inconnu',
            role: member.job || member.role || 'Collaborateur',
            // status field removed - no longer required
            // status: member.status || 'offline',
            avatar: `${member.name?.charAt(0) || 'C'}`.toUpperCase()
          }));
        
        setCollaborators(formattedCollaborators);
      } catch (error) {
        console.error('Error fetching dashboard metrics:', error);
        // Fallback to default values
        setMetrics({
          revenue: 0,
          newClients: 0,
          activeOrders: 0,
          negotiatedQuotes: 0
        });
        // Try to fetch members separately as fallback
        try {
          const fallbackMembersResponse = await authFetch('http://localhost:5000/api/membres', {}, logout);
          const fallbackMembers = fallbackMembersResponse ? await fallbackMembersResponse.json() : [];
          
          const formattedFallbackCollaborators = fallbackMembers
            .filter(member => member && member._id) // Filter out undefined/null members
            .map((member) => ({
              id: member._id,
              name: member.name || 'Collaborateur Inconnu',
              role: member.job || member.role || 'Collaborateur',
              // status field removed - no longer required
              // status: member.status || 'offline',
              avatar: `${member.name?.charAt(0) || 'C'}`.toUpperCase()
            }));
          
          setCollaborators(formattedFallbackCollaborators);
        } catch {
          setCollaborators([]);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchMetrics();
  }, [logout]);

  const quickActions = [
    {
      title: 'Créer Commande',
      icon: 'ri-shopping-cart-2-line',
      color: 'from-blue-500 to-blue-600',
      path: '/commandes'
    },
    {
      title: 'Consulter Services',
      icon: 'ri-apps-2-line',
      color: 'from-purple-main to-purple-main',
      path: '/catalogue'
    },
    {
      title: 'Générer Devis',
      icon: 'ri-file-list-3-line',
      color: 'from-green-500 to-green-600',
      path: '/devis'
    }
  ];



  return (
    <div className="min-h-screen">
      <Header onglet="Dashboard" icon="📊">
        <div className="px-4 sm:px-6 py-6">
          <div className="w-full mx-auto">
            {/* Hero Slider */}
            <div className="w-full">
              <HeroSlider
                slides={[
                  {
                    title: "GESTION DES COMMANDES",
                    subtitle: "Gérez votre entreprise efficacement avec nos outils.",
                  },
                  {
                    title: "Suivez vos progrès",
                    subtitle: "Surveillez les commandes, clients et revenus en temps réel.",
                  },
                  {
                    title: "Optimisez vos opérations",
                    subtitle: "Créez des commandes, générez des devis et gérez vos équipes.",
                  },
                ]}
                showButton={false}
                className="h-80"
              />
            </div>

            {/* Metrics Cards */}
            {loading ? (
              <div className="flex justify-center items-center h-40 mb-8">
                <p className="text-gray-600">Chargement des métriques...</p>
              </div>
            ) : (
              <div className="mb-8">
                <div className="flex flex-col lg:flex-row gap-8 w-full">
                  {/* Metrics Grid (2x2) */}
                  <div className="grid grid-cols-2 gap-6 flex-1 w-full">
                    {/* Revenue Card */}
                    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 aspect-square flex flex-col justify-between">
                      <div>
                        <p className="text-gray-600 text-base font-medium">Chiffre d'affaires</p>
                        <p className="text-2xl font-bold text-gray-800 mt-2">{metrics.revenue.toLocaleString()} DH</p>
                      </div>
                      <div className="bg-green-50 text-green-600 p-3 rounded-xl self-start">
                        <i className="ri-money-dollar-circle-line text-xl"></i>
                      </div>
                    </div>
                    
                    {/* New Clients Card */}
                    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 aspect-square flex flex-col justify-between">
                      <div>
                        <p className="text-gray-600 text-base font-medium">Nouveaux Clients (ce mois)</p>
                        <p className="text-2xl font-bold text-gray-800 mt-2">{metrics.newClients}</p>
                      </div>
                      <div className="bg-blue-50 text-blue-600 p-3 rounded-xl self-start">
                        <i className="ri-user-line text-xl"></i>
                      </div>
                    </div>
                    
                    {/* Active Orders Card */}
                    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 aspect-square flex flex-col justify-between">
                      <div>
                        <p className="text-gray-600 text-base font-medium">Commandes Actives</p>
                        <p className="text-2xl font-bold text-gray-800 mt-2">{metrics.activeOrders}</p>
                      </div>
                      <div className="bg-purple-50 text-purple-main p-3 rounded-xl self-start">
                        <i className="ri-shopping-cart-line text-xl"></i>
                      </div>
                    </div>
                    
                    {/* Quotes Today Card */}
                    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 aspect-square flex flex-col justify-between">
                      <div>
                        <p className="text-gray-600 text-base font-medium">Devis du Jour</p>
                        <p className="text-2xl font-bold text-gray-800 mt-2">{metrics.negotiatedQuotes}</p>
                      </div>
                      <div className="bg-orange-50 text-orange-600 p-3 rounded-xl self-start">
                        <i className="ri-file-text-line text-xl"></i>
                      </div>
                    </div>
                  </div>
                  
                  {/* Statistics Chart */}
                  <div className="bg-white rounded-2xl p-6 shadow-lg flex-1 w-full">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Statistiques</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
                      {/* Revenue Chart */}
                      <div className="h-80">
                        <h4 className="text-lg font-semibold text-gray-700 mb-2">Revenus Mensuels</h4>
                        <ResponsiveContainer width="100%" height="100%" minWidth={300} minHeight={300}>
                          <BarChart data={revenueData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                            <XAxis dataKey="month" stroke="#6B7280" />
                            <YAxis stroke="#6B7280" tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                            <Tooltip 
                              formatter={(value) => [`${value.toLocaleString()} DH`, 'Revenus']}
                              contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                              labelStyle={{ fontWeight: 'bold', color: '#374151' }}
                            />
                            <Legend />
                            <Bar 
                              dataKey="revenue" 
                              name="Revenus"
                              fill="url(#colorGradient)"
                              radius={[4, 4, 0, 0]}
                            >
                              {revenueData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill="url(#colorGradient)" />
                              ))}
                            </Bar>
                            <defs>
                              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6B37FA" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#2C0A69" stopOpacity={0.8}/>
                              </linearGradient>
                            </defs>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      
                      {/* Orders vs Quotes Chart */}
                      <div className="h-80">
                        <h4 className="text-lg font-semibold text-gray-700 mb-2">Commandes vs Devis</h4>
                        <ResponsiveContainer width="100%" height="100%" minWidth={300} minHeight={300}>
                          <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <Pie
                              data={ordersQuotesData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={80}
                              innerRadius={40}
                              fill="#8884d8"
                              dataKey="value"
                              nameKey="name"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {ordersQuotesData.map((entry, index) => (
                                <Cell 
                                  key={`cell-${index}`} 
                                  fill={index === 0 ? '#6B37FA' : '#10B981'}
                                  stroke="transparent"
                                  strokeWidth={2}
                                />
                              ))}
                            </Pie>
                            <Tooltip 
                              formatter={(value, name) => [value, name]}
                              contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                              labelStyle={{ fontWeight: 'bold', color: '#374151' }}
                            />
                            <Legend 
                              layout="horizontal" 
                              verticalAlign="bottom" 
                              align="center"
                              formatter={(value) => <span style={{ color: '#4B5563', fontSize: '12px' }}>{value}</span>}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
                

              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {quickActions.map((action, index) => (
                <div 
                  key={index} 
                  className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group"
                  onClick={() => navigate(action.path)}
                >
                  <div className={`bg-gradient-to-r ${action.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <i className={`${action.icon} text-white text-2xl`}></i>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{action.title}</h3>
                  <p className="text-gray-600">Cliquez pour accéder à {action.title.toLowerCase()}</p>
                </div>
              ))}
            </div>

            {/* Available Collaborators */}
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Collaborateurs Disponibles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {collaborators.map((collaborator) => (
                  <div key={collaborator.id} className="border border-gray-200 rounded-xl p-5 hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-gray-50 to-white hover:from-white hover:to-gray-50">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 ${
                        collaborator.status === 'available' ? 'bg-gradient-to-r from-green-400 to-green-600' :
                        collaborator.status === 'busy' ? 'bg-gradient-to-r from-red-400 to-red-600' : 'bg-gradient-to-r from-gray-400 to-gray-600'}`}>
                        {collaborator.avatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-gray-800 truncate">{collaborator.name}</h4>
                        <p className="text-sm text-gray-600 truncate">{collaborator.role}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <div className={`w-2 h-2 rounded-full ${
                            collaborator.status === 'available' ? 'bg-green-500' :
                            collaborator.status === 'busy' ? 'bg-red-500' : 'bg-gray-400'}`}></div>
                          <span className="text-xs text-gray-500 capitalize">
                            {collaborator.status === 'available' ? 'Disponible' : 
                             collaborator.status === 'busy' ? 'Occupé' : 'Hors ligne'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Header>
    </div>
  );
}

export default LandingPage;