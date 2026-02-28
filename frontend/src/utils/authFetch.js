let isRedirecting = false;
let lastAlertTime = 0;
const ALERT_COOLDOWN = 5000; // 5 seconds cooldown

export const authFetch = async(url, options = {},logoutCallback) => {
    const token = localStorage.getItem('token');

    // Check if token exists
    if (!token) {
        console.warn('No token found in localStorage');
        if (logoutCallback) logoutCallback();
        window.location.href = '/login';
        return null;
    }

    const isFormData = options && options.body instanceof FormData;
    const headers = {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    };

    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });

        // More specific error handling
        if (response.status === 401) {
            const currentTime = Date.now();
            // Prevent spamming alerts
            if (currentTime - lastAlertTime > ALERT_COOLDOWN) {
                if(isRedirecting) return null;
                isRedirecting = true;
                lastAlertTime = currentTime;
                
                console.log('Token expired or invalid - status 401');
                if (logoutCallback) logoutCallback();
                alert('Votre session a expiré. Vous allez être redirigé vers la page de connexion.');
                window.location.href = '/login';
            }
            return null;
        }
        
        if (response.status === 403) {
            const currentTime = Date.now();
            if (currentTime - lastAlertTime > ALERT_COOLDOWN) {
                if(isRedirecting) return null;
                isRedirecting = true;
                lastAlertTime = currentTime;
                
                console.log('Access forbidden - status 403');
                if (logoutCallback) logoutCallback();
                alert('Accès non autorisé. Vous allez être redirigé vers la page de connexion.');
                window.location.href = '/login';
            }
            return null;
        }

        // Return the response object so the caller can handle json() or other processing
        return response;
    } catch (error) {
        console.error('Network error in authFetch:', error);
        // Don't trigger session expiration for network errors
        return null;
    }
};