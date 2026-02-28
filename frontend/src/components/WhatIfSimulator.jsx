import React, { useState, useEffect } from 'react';

// Mock baseline data
const baselineData = {
  clients: 142,
  monthlyRevenue: 245680,
  conversionRate: 23,
  avgOrderValue: 8500,
  clientRetention: 85,
  marketingSpend: 15000,
  teamProductivity: 78
};

function WhatIfSimulator() {
  const [scenarios, setScenarios] = useState([
    {
      id: 1,
      name: 'Standard Pricing',
      description: 'Current business conditions',
      isActive: true,
      parameters: { ...baselineData },
      results: {
        projectedRevenue: 245680,
        projectedClients: 142,
        profitMargin: 32,
        roi: 245
      }
    },
    {
      id: 2,
      name: 'Aggressive Growth',
      description: 'Increased marketing and premium pricing',
      isActive: false,
      parameters: {
        ...baselineData,
        marketingSpend: 25000,
        conversionRate: 35,
        avgOrderValue: 12000
      },
      results: {
        projectedRevenue: 385000,
        projectedClients: 198,
        profitMargin: 28,
        roi: 185
      }
    }
  ]);
  
  const [activeScenario, setActiveScenario] = useState(1);
  const [newScenarioName, setNewScenarioName] = useState('');
  const [showParameterEditor, setShowParameterEditor] = useState(false);
  const [tempParameters, setTempParameters] = useState({ ...baselineData });

  // Calculate scenario results based on parameters
  const calculateResults = (params) => {
    const revenueMultiplier = (params.conversionRate / baselineData.conversionRate) * 
                            (params.avgOrderValue / baselineData.avgOrderValue);
    
    const clientGrowth = (params.marketingSpend / baselineData.marketingSpend) * 
                        (params.conversionRate / baselineData.conversionRate);
    
    const projectedRevenue = Math.round(baselineData.monthlyRevenue * revenueMultiplier);
    const projectedClients = Math.round(baselineData.clients * clientGrowth);
    const profitMargin = Math.max(15, 40 - (params.marketingSpend / 1000));
    const roi = Math.round((projectedRevenue - params.marketingSpend) / params.marketingSpend * 100);
    
    return {
      projectedRevenue,
      projectedClients,
      profitMargin: Math.round(profitMargin),
      roi: Math.max(50, roi)
    };
  };

  // Update temp parameters and recalculate
  const updateParameter = (param, value) => {
    const newParams = { ...tempParameters, [param]: parseFloat(value) || 0 };
    setTempParameters(newParams);
  };

  const createNewScenario = () => {
    if (!newScenarioName.trim()) return;
    
    const newScenario = {
      id: Date.now(),
      name: newScenarioName,
      description: 'Custom scenario',
      isActive: false,
      parameters: { ...tempParameters },
      results: calculateResults(tempParameters)
    };
    
    setScenarios([...scenarios, newScenario]);
    setNewScenarioName('');
    setShowParameterEditor(false);
  };

  const activateScenario = (id) => {
    setScenarios(scenarios.map(scenario => ({
      ...scenario,
      isActive: scenario.id === id
    })));
    setActiveScenario(id);
  };

  const deleteScenario = (id) => {
    if (scenarios.length <= 1) return; // Keep at least one scenario
    setScenarios(scenarios.filter(scenario => scenario.id !== id));
    if (activeScenario === id) {
      setActiveScenario(scenarios[0].id);
    }
  };

  const getImpactClass = (current, baseline, isPositiveGood = true) => {
    const diff = current - baseline;
    const percentChange = (diff / baseline) * 100;
    
    if (Math.abs(percentChange) < 5) return 'text-gray-600';
    if ((diff > 0 && isPositiveGood) || (diff < 0 && !isPositiveGood)) {
      return 'text-green-600';
    }
    return 'text-red-600';
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-FR').format(value) + ' DH';
  };

  const activeScenarioData = scenarios.find(s => s.id === activeScenario) || scenarios[0];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-navy dark:text-white">🔮 Hypothetical Scenario Simulator</h2>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-1">
              Model different business scenarios without affecting real data
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowParameterEditor(!showParameterEditor)}
              className="px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-purple-main to-purple-dark text-white rounded-lg hover:from-purple-dark hover:to-purple-dark transition-all shadow-md flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
            >
              <i className="ri-add-line text-sm sm:text-base"></i>
              <span className="hidden xs:inline">New Scenario</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scenario Creation Panel */}
      {showParameterEditor && (
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-purple-50 dark:bg-purple-900/20">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Créer un Nouveau Scénario</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom du Scénario
              </label>
              <input
                type="text"
                value={newScenarioName}
                onChange={(e) => setNewScenarioName(e.target.value)}
                placeholder="ex: Boost Saison des Fêtes"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-main"
              />
            </div>
            
            <div className="flex items-end gap-2">
              <button
                onClick={createNewScenario}
                disabled={!newScenarioName.trim()}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Create Scenario
              </button>
              <button
                onClick={() => setShowParameterEditor(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Clients: {tempParameters.clients}
              </label>
              <input
                type="range"
                min="50"
                max="300"
                value={tempParameters.clients}
                onChange={(e) => updateParameter('clients', e.target.value)}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Monthly Revenue: {formatCurrency(tempParameters.monthlyRevenue)}
              </label>
              <input
                type="range"
                min="100000"
                max="500000"
                step="5000"
                value={tempParameters.monthlyRevenue}
                onChange={(e) => updateParameter('monthlyRevenue', e.target.value)}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Conversion Rate: {tempParameters.conversionRate}%
              </label>
              <input
                type="range"
                min="5"
                max="50"
                value={tempParameters.conversionRate}
                onChange={(e) => updateParameter('conversionRate', e.target.value)}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Avg Order Value: {formatCurrency(tempParameters.avgOrderValue)}
              </label>
              <input
                type="range"
                min="5000"
                max="20000"
                step="500"
                value={tempParameters.avgOrderValue}
                onChange={(e) => updateParameter('avgOrderValue', e.target.value)}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Marketing Spend: {formatCurrency(tempParameters.marketingSpend)}
              </label>
              <input
                type="range"
                min="5000"
                max="50000"
                step="1000"
                value={tempParameters.marketingSpend}
                onChange={(e) => updateParameter('marketingSpend', e.target.value)}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Client Retention: {tempParameters.clientRetention}%
              </label>
              <input
                type="range"
                min="60"
                max="95"
                value={tempParameters.clientRetention}
                onChange={(e) => updateParameter('clientRetention', e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Scenario Comparison */}
      <div className="p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Scenario Comparison</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scenarios List */}
          <div className="space-y-3">
            {scenarios.map((scenario) => (
              <div
                key={scenario.id}
                className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                  scenario.isActive
                    ? 'border-purple-main bg-purple-50 dark:bg-purple-900/30'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
                onClick={() => activateScenario(scenario.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {scenario.name}
                      </h4>
                      {scenario.isActive && (
                        <span className="px-2 py-0.5 bg-purple-main text-white text-xs rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {scenario.description}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Clients:</span>
                        <span className={`font-medium ml-1 ${getImpactClass(scenario.parameters.clients, baselineData.clients)}`}>
                          {scenario.parameters.clients}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Marketing:</span>
                        <span className={`font-medium ml-1 ${getImpactClass(scenario.parameters.marketingSpend, baselineData.marketingSpend, false)}`}>
                          {formatCurrency(scenario.parameters.marketingSpend)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {scenarios.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteScenario(scenario.id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Results Panel */}
          <div className="bg-gray-50 dark:bg-gray-750 rounded-lg p-6">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
              Projected Impact: {activeScenarioData.name}
            </h4>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-main mb-1">
                    {formatCurrency(activeScenarioData.results.projectedRevenue)}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Projected Revenue</div>
                  <div className={`text-xs mt-1 ${getImpactClass(activeScenarioData.results.projectedRevenue, baselineData.monthlyRevenue)}`}>
                    {activeScenarioData.results.projectedRevenue > baselineData.monthlyRevenue ? '↗' : '↘'} 
                    {Math.abs(Math.round(((activeScenarioData.results.projectedRevenue - baselineData.monthlyRevenue) / baselineData.monthlyRevenue) * 100))}% change
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-main mb-1">
                    {activeScenarioData.results.projectedClients}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Projected Clients</div>
                  <div className={`text-xs mt-1 ${getImpactClass(activeScenarioData.results.projectedClients, baselineData.clients)}`}>
                    {activeScenarioData.results.projectedClients > baselineData.clients ? '↗' : '↘'} 
                    {Math.abs(Math.round(((activeScenarioData.results.projectedClients - baselineData.clients) / baselineData.clients) * 100))}% change
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-main mb-1">
                    {activeScenarioData.results.profitMargin}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Profit Margin</div>
                  <div className={`text-xs mt-1 ${getImpactClass(activeScenarioData.results.profitMargin, 32)}`}>
                    {activeScenarioData.results.profitMargin > 32 ? '↗' : '↘'} 
                    {Math.abs(activeScenarioData.results.profitMargin - 32)}% pts change
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-main mb-1">
                    {activeScenarioData.results.roi}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">ROI</div>
                  <div className={`text-xs mt-1 ${getImpactClass(activeScenarioData.results.roi, 245)}`}>
                    {activeScenarioData.results.roi > 245 ? '↗' : '↘'} 
                    {Math.abs(Math.round(((activeScenarioData.results.roi - 245) / 245) * 100))}% change
                  </div>
                </div>
              </div>
              
              {/* Key Metrics */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h5 className="font-medium text-gray-900 dark:text-white mb-3">Key Parameters</h5>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Taux de Conversion:</span>
                    <span className={getImpactClass(activeScenarioData.parameters.conversionRate, baselineData.conversionRate)}>
                      {activeScenarioData.parameters.conversionRate}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Avg Order Value:</span>
                    <span className={getImpactClass(activeScenarioData.parameters.avgOrderValue, baselineData.avgOrderValue)}>
                      {formatCurrency(activeScenarioData.parameters.avgOrderValue)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Rétention Clients:</span>
                    <span className={getImpactClass(activeScenarioData.parameters.clientRetention, baselineData.clientRetention)}>
                      {activeScenarioData.parameters.clientRetention}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750 rounded-b-2xl">
        <div className="text-center text-sm text-gray-500 dark:text-gray-400">
          <p>💡 Changes are simulated only and do not affect your actual business data</p>
          <p className="mt-1">Use these insights to make informed business decisions</p>
        </div>
      </div>
    </div>
  );
}

export default WhatIfSimulator;