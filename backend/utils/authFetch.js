// In your authFetch utility file
export const authFetch = async (url, options = {}, logout) => {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Check if response is JSON before parsing
    const contentType = response.headers.get('content-type');
    
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        logout?.();
        return null;
      }
      
      // Handle non-JSON error responses
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      } else {
        const text = await response.text();
        throw new Error(`Server error: ${response.status} - ${text.substring(0, 100)}`);
      }
    }

    // Parse only if JSON
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    } else {
      // Return text for non-JSON responses
      return response.text();
    }
    
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
};