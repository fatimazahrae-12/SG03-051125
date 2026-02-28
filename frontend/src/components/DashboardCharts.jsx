import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

// Enhanced mock data with more realistic business metrics
const revenueData = [
  { month: 'Jan', revenue: 120000, orders: 45, clients: 32, growth: 5 },
  { month: 'Feb', revenue: 190000, orders: 68, clients: 45, growth: 12 },
  { month: 'Mar', revenue: 150000, orders: 52, clients: 38, growth: -8 },
  { month: 'Apr', revenue: 180000, orders: 61, clients: 42, growth: 8 },
  { month: 'May', revenue: 160000, orders: 55, clients: 39, growth: -5 },
  { month: 'Jun', revenue: 210000, orders: 78, clients: 52, growth: 15 },
  { month: 'Jul', revenue: 170000, orders: 63, clients: 44, growth: -10 },
  { month: 'Aug', revenue: 220000, orders: 82, clients: 58, growth: 18 },
  { month: 'Sep', revenue: 190000, orders: 71, clients: 51, growth: -7 },
  { month: 'Oct', revenue: 180000, orders: 67, clients: 48, growth: -3 },
  { month: 'Nov', revenue: 200000, orders: 74, clients: 53, growth: 7 },
  { month: 'Dec', revenue: 230000, orders: 89, clients: 62, growth: 15 }
];

const clientTypeData = [
  { name: 'Particulier', value: 65, color: '#6B37FA' },
  { name: 'Entreprise', value: 35, color: '#2C0A69' }
];

const servicePerformanceData = [
  { service: 'Design Graphique', performance: 92, volume: 120, revenue: 85000 },
  { service: 'Développement Web', performance: 88, volume: 95, revenue: 120000 },
  { service: 'Marketing Digital', performance: 95, volume: 142, revenue: 95000 },
  { service: 'Impression', performance: 85, volume: 78, revenue: 45000 },
  { service: 'Vidéo & Animation', performance: 90, volume: 65, revenue: 75000 }
];

// Additional chart data
const growthTrendData = [
  { period: 'Q1', revenue: 460000, target: 450000, growth: 2.2 },
  { period: 'Q2', revenue: 540000, target: 520000, growth: 3.8 },
  { period: 'Q3', revenue: 570000, target: 550000, growth: 3.6 },
  { period: 'Q4', revenue: 630000, target: 600000, growth: 5.0 }
];

const COLORS = ['#6B37FA', '#2C0A69', '#8B5CF6', '#7C3AED', '#5B21B6'];

function DashboardCharts() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('12months');
  const [chartType, setChartType] = useState('line');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [chartData, setChartData] = useState(revenueData);
  const [autoRefresh, setAutoRefresh] = useState(true);
  
  const chartContainerRef = useRef(null);

  // Auto-refresh simulation
  useEffect(() => {
    if (!autoRefresh) return;
    
    const interval = setInterval(() => {
      // Simulate real-time data updates
      setChartData(prevData => {
        const newData = [...prevData];
        const lastIndex = newData.length - 1;
        newData[lastIndex] = {
          ...newData[lastIndex],
          revenue: newData[lastIndex].revenue + Math.floor(Math.random() * 2000 - 1000),
          orders: newData[lastIndex].orders + Math.floor(Math.random() * 5 - 2),
          clients: Math.max(0, newData[lastIndex].clients + Math.floor(Math.random() * 3 - 1))
        };
        return newData;
      });
    }, 15000); // Update every 15 seconds
    
    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Filter data based on time range
  useEffect(() => {
    let filteredData = [...revenueData];
    
    switch (selectedTimeRange) {
      case '3months':
        filteredData = filteredData.slice(-3);
        break;
      case '6months':
        filteredData = filteredData.slice(-6);
        break;
      case '12months':
      default:
        // Keep all data
        break;
    }
    
    setChartData(filteredData);
  }, [selectedTimeRange]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-xs sm:text-sm">
              {entry.name}: {entry.value.toLocaleString()} {entry.name === 'revenue' ? 'DH' : 'orders'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-bold text-gray-900 dark:text-white text-sm">{payload[0].name}</p>
          <p className="text-purple-main text-sm">{payload[0].value}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Enhanced Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <h3 className="text-lg font-bold text-navy dark:text-white">📈 Interactive Analytics Dashboard</h3>
            
          <div className="flex flex-wrap gap-3">
            {/* Auto-refresh toggle */}
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                autoRefresh
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              Auto-refresh {autoRefresh ? 'ON' : 'OFF'}
            </button>
              
            {/* Chart type selector */}
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              {['line', 'area', 'bar'].map((type) => (
                <button
                  key={type}
                  onClick={() => setChartType(type)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${
                    chartType === type
                      ? 'bg-white dark:bg-gray-600 text-purple-main shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
          
        {/* Time Range and Metric Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Time Period
            </label>
            <div className="flex flex-wrap gap-2">
              {['3months', '6months', '12months'].map((range) => (
                <button
                  key={range}
                  onClick={() => setSelectedTimeRange(range)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    selectedTimeRange === range
                      ? 'bg-gradient-to-r from-purple-main to-purple-dark text-white shadow-md'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  {range === '3months' ? '3 Months' : range === '6months' ? '6 Months' : '12 Months'}
                </button>
              ))}
            </div>
          </div>
            
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Data Metric
            </label>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-main"
            >
              <option value="revenue">Revenue</option>
              <option value="orders">Orders</option>
              <option value="clients">Clients</option>
              <option value="growth">Growth Rate</option>
            </select>
          </div>
        </div>
      </div>

      {/* Revenue Trend Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-navy dark:text-white">Revenue Trend</h3>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <div className="w-3 h-3 bg-purple-main rounded-full"></div>
            <span>Revenue (DH)</span>
            <div className="w-3 h-3 bg-purple-dark rounded-full"></div>
            <span>Orders</span>
          </div>
        </div>
        <div className="h-64 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="month" 
                stroke="#6B7280" 
                tick={{ fill: '#6B7280' }}
              />
              <YAxis 
                yAxisId="left" 
                stroke="#6B7280" 
                tick={{ fill: '#6B7280' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                stroke="#6B7280" 
                tick={{ fill: '#6B7280' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="revenue" 
                name="Revenue"
                stroke="#6B37FA" 
                strokeWidth={3}
                dot={{ fill: '#6B37FA', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#6B37FA', strokeWidth: 2 }}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="orders" 
                name="Orders"
                stroke="#2C0A69" 
                strokeWidth={3}
                dot={{ fill: '#2C0A69', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#2C0A69', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Client Distribution and Service Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client Type Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-lg font-bold text-navy dark:text-white mb-6">Client Distribution</h3>
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={clientTypeData}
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
                  {clientTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  formatter={(value) => <span className="text-gray-700 dark:text-gray-300 text-sm">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Service Performance */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-lg font-bold text-navy dark:text-white mb-6">Service Performance</h3>
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={servicePerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="service" 
                  stroke="#6B7280"
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  stroke="#6B7280"
                  tick={{ fill: '#6B7280' }}
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'Performance']}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #E5E7EB', 
                    borderRadius: '0.5rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="performance" 
                  name="Performance"
                  fill="#6B37FA"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-bold text-navy dark:text-white mb-4">Interactive Analytics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Performance Threshold
            </label>
            <input 
              type="range" 
              min="70" 
              max="100" 
              defaultValue="85"
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="text-center mt-2 text-purple-main font-bold">85%</div>
          </div>
          
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Data Smoothing
            </label>
            <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option>None</option>
              <option>Light</option>
              <option>Medium</option>
              <option>Heavy</option>
            </select>
          </div>
          
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Chart Type
            </label>
            <div className="flex gap-2">
              <button className="flex-1 px-3 py-2 bg-purple-main text-white rounded-lg text-sm">Line</button>
              <button className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm">Bar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardCharts;