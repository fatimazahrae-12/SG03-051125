import React, { useState, useEffect, useMemo } from 'react';

// Mock search data
const mockSearchData = [
  // Clients
  { id: 'client_1', type: 'client', name: 'Marie Dubois', category: 'Particulier', email: 'marie.dubois@email.com', phone: '+33 1 23 45 67 89', status: 'active' },
  { id: 'client_2', type: 'client', name: 'TechCorp Solutions', category: 'Entreprise', email: 'contact@techcorp.com', phone: '+33 1 98 76 54 32', status: 'active' },
  { id: 'client_3', type: 'client', name: 'ABC Company', category: 'Entreprise', email: 'info@abccompany.com', phone: '+33 4 56 78 90 12', status: 'new' },
  { id: 'client_4', type: 'client', name: 'Pierre Martin', category: 'Particulier', email: 'pierre.martin@email.com', phone: '+33 6 78 90 12 34', status: 'inactive' },
  
  // Orders
  { id: 'order_1', type: 'order', name: 'Order #CMD-042', client: 'TechCorp Solutions', status: 'En cours', total: 15600, date: '2024-01-15' },
  { id: 'order_2', type: 'order', name: 'Order #CMD-043', client: 'Marie Dubois', status: 'En attente', total: 8900, date: '2024-01-16' },
  { id: 'order_3', type: 'order', name: 'Order #CMD-044', client: 'ABC Company', status: 'Terminé', total: 12450, date: '2024-01-14' },
  
  // Quotes
  { id: 'quote_1', type: 'quote', name: 'Quote #DV-023', client: 'XYZ Corporation', status: 'Pending', total: 18750, date: '2024-01-17' },
  { id: 'quote_2', type: 'quote', name: 'Quote #DV-024', client: 'Jean Dupont', status: 'Accepted', total: 6500, date: '2024-01-16' },
  
  // Services
  { id: 'service_1', type: 'service', name: 'Web Design Package', category: 'Développement Web', price: 8500, duration: '2-3 weeks' },
  { id: 'service_2', type: 'service', name: 'Brand Identity Design', category: 'Design Graphique', price: 12000, duration: '3-4 weeks' },
  { id: 'service_3', type: 'service', name: 'Social Media Marketing', category: 'Marketing Digital', price: 2500, duration: 'Monthly' },
  
  // Reports
  { id: 'report_1', type: 'report', name: 'Monthly Revenue Report Q4', period: 'Q4 2023', generated: '2024-01-05', status: 'completed' },
  { id: 'report_2', type: 'report', name: 'Client Acquisition Analysis', period: 'January 2024', generated: '2024-01-15', status: 'draft' },
  
  // Team Members
  { id: 'member_1', type: 'member', name: 'Jean Martin', role: 'Designer', email: 'jean.martin@company.com', status: 'online' },
  { id: 'member_2', type: 'member', name: 'Sophie Lambert', role: 'Developer', email: 'sophie.lambert@company.com', status: 'busy' },
  { id: 'member_3', type: 'member', name: 'Pierre Dubois', role: 'Marketing', email: 'pierre.dubois@company.com', status: 'offline' }
];

// Simple typo tolerance function
const calculateSimilarity = (str1, str2) => {
  str1 = str1.toLowerCase();
  str2 = str2.toLowerCase();
  
  if (str1 === str2) return 1;
  if (str1.includes(str2) || str2.includes(str1)) return 0.8;
  
  // Levenshtein distance for typo tolerance
  const matrix = Array(str2.length + 1).fill().map(() => Array(str1.length + 1).fill(0));
  
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,     // insertion
        matrix[j - 1][i] + 1,     // deletion
        matrix[j - 1][i - 1] + cost // substitution
      );
    }
  }
  
  const distance = matrix[str2.length][str1.length];
  const maxLength = Math.max(str1.length, str2.length);
  return 1 - (distance / maxLength);
};

// Fuzzy search function
const fuzzySearch = (query, data, threshold = 0.3) => {
  if (!query.trim()) return [];
  
  const results = [];
  const searchTerms = query.toLowerCase().split(/\s+/);
  
  data.forEach(item => {
    let maxScore = 0;
    let matchedFields = [];
    
    // Check all searchable fields
    const searchableFields = [
      item.name,
      item.client,
      item.category,
      item.email,
      item.role,
      item.status,
      item.type
    ].filter(Boolean);
    
    searchableFields.forEach(field => {
      searchTerms.forEach(term => {
        const similarity = calculateSimilarity(field, term);
        if (similarity > threshold && similarity > maxScore) {
          maxScore = similarity;
          if (!matchedFields.includes(field)) {
            matchedFields.push(field);
          }
        }
      });
    });
    
    if (maxScore > threshold) {
      results.push({
        ...item,
        score: maxScore,
        matchedFields: matchedFields.slice(0, 2) // Limit to 2 matched fields
      });
    }
  });
  
  return results.sort((a, b) => b.score - a.score);
};

// Recent searches storage
const getRecentSearches = () => {
  const stored = localStorage.getItem('recentSearches');
  return stored ? JSON.parse(stored) : [];
};

const addRecentSearch = (query) => {
  if (!query.trim()) return;
  
  const recent = getRecentSearches();
  const updated = [query, ...recent.filter(item => item !== query)].slice(0, 5);
  localStorage.setItem('recentSearches', JSON.stringify(updated));
};

function IntelligentSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchHistory, setSearchHistory] = useState([]);

  // Load recent searches on component mount
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  // Perform search with debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    setShowSuggestions(true);
    
    // Simulate API delay
    const timeout = setTimeout(() => {
      const searchResults = fuzzySearch(query, mockSearchData);
      setResults(searchResults);
      setIsLoading(false);
      
      // Add to search history
      if (searchResults.length > 0) {
        setSearchHistory(prev => [...prev.slice(0, 9), {
          query,
          timestamp: new Date(),
          resultCount: searchResults.length
        }]);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  const handleSearch = (searchQuery = query) => {
    if (searchQuery.trim()) {
      addRecentSearch(searchQuery);
      setRecentSearches(getRecentSearches());
      setQuery(searchQuery);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setShowSuggestions(false);
  };

  const getTypeIcon = (type) => {
    const icons = {
      client: 'ri-user-line',
      order: 'ri-shopping-cart-line',
      quote: 'ri-file-text-line',
      service: 'ri-apps-line',
      report: 'ri-file-chart-line',
      member: 'ri-team-line'
    };
    return icons[type] || 'ri-search-line';
  };

  const getTypeColor = (type) => {
    const colors = {
      client: 'bg-blue-100 text-blue-800',
      order: 'bg-green-100 text-green-800',
      quote: 'bg-yellow-100 text-yellow-800',
      service: 'bg-purple-100 text-purple-800',
      report: 'bg-indigo-100 text-indigo-800',
      member: 'bg-pink-100 text-pink-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const filteredResults = activeFilter === 'all' 
    ? results 
    : results.filter(result => result.type === activeFilter);

  const resultTypes = [...new Set(results.map(r => r.type))];

  return (
    <div className="relative">
      {/* Search Input */}
      <div className="relative">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query && setShowSuggestions(true)}
            placeholder="Rechercher tout... (Essayez: 'marie', 'web design', 'commande 042')"
            className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-main focus:border-transparent text-sm sm:text-lg"
          />
          <div className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2">
            <i className="ri-search-line text-gray-400 text-sm sm:text-lg"></i>
          </div>
          {query && (
            <button
              onClick={clearSearch}
              className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <i className="ri-close-line text-sm sm:text-lg"></i>
            </button>
          )}
        </div>
        
        {/* Search Stats */}
        {query && results.length > 0 && (
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 flex items-center gap-4">
            <span>{results.length} résultats trouvés</span>
            <span className="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
              Typo tolerance: {Math.round(results[0]?.score * 100 || 0)}% match
            </span>
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-96 overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-main mx-auto"></div>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Searching...</p>
            </div>
          ) : query.trim() ? (
            <>
              {/* Filter Tabs */}
              {results.length > 0 && (
                <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setActiveFilter('all')}
                      className={`px-3 py-1 text-xs rounded-full transition-all ${
                        activeFilter === 'all'
                          ? 'bg-purple-main text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      All ({results.length})
                    </button>
                    {resultTypes.map(type => (
                      <button
                        key={type}
                        onClick={() => setActiveFilter(type)}
                        className={`px-3 py-1 text-xs rounded-full capitalize transition-all ${
                          activeFilter === type
                            ? 'bg-purple-main text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {type} ({results.filter(r => r.type === type).length})
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Results */}
              <div className="max-h-80 overflow-y-auto">
                {filteredResults.length === 0 ? (
                  <div className="p-6 text-center">
                    <div className="text-3xl mb-2">🔍</div>
                    <p className="text-gray-500 dark:text-gray-400">
                      Aucun résultat trouvé pour "{query}"
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      Essayez des mots-clés différents ou vérifiez l'orthographe
                    </p>
                  </div>
                ) : (
                  filteredResults.map((result, index) => (
                    <div
                      key={`${result.id}-${index}`}
                      className="p-4 border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer transition-colors"
                      onClick={() => {
                        handleSearch(result.name);
                        setShowSuggestions(false);
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getTypeColor(result.type)}`}>
                          <i className={`${getTypeIcon(result.type)} text-lg`}></i>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                              {result.name}
                            </h3>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${getTypeColor(result.type)}`}>
                              {result.type}
                            </span>
                          </div>
                          
                          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                            {result.client && <span>Client: {result.client} • </span>}
                            {result.category && <span>Category: {result.category} • </span>}
                            {result.status && <span className="capitalize">{result.status}</span>}
                          </div>
                          
                          {result.matchedFields && result.matchedFields.length > 0 && (
                            <div className="text-xs text-gray-500 dark:text-gray-500">
                              Matched: {result.matchedFields.join(', ')}
                            </div>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {Math.round(result.score * 100)}% match
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            /* Recent Searches */
            recentSearches.length > 0 && (
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900 dark:text-white">Recent Searches</h3>
                  <button
                    onClick={() => {
                      localStorage.removeItem('recentSearches');
                      setRecentSearches([]);
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearch(search)}
                      className="w-full text-left p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm flex items-center gap-2"
                    >
                      <i className="ri-history-line text-gray-400"></i>
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Search Tips */}
      {!query && (
        <div className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          <p className="mb-1">💡 Search tips:</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Try partial names: "marie" finds "Marie Dubois"</li>
            <li>Typo tolerance: "tehcorp" finds "TechCorp"</li>
            <li>Search across fields: client names, order IDs, service types</li>
            <li>Use filters to narrow results</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default IntelligentSearch;