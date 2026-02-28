// Debug script to check JWT token validity
const jwt = require('jsonwebtoken');

// Get token from localStorage (you'll need to copy this from your browser's localStorage)
const token = 'YOUR_TOKEN_HERE'; // Replace with actual token

const JWT_SECRET = '3a52d4b8bc51b7b22f62666e8433a17457024d060e204e4c5473e64696493d69';

try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('Token is valid!');
    console.log('Decoded payload:', decoded);
    console.log('Expiration time:', new Date(decoded.exp * 1000));
    console.log('Current time:', new Date());
    console.log('Time until expiration:', new Date(decoded.exp * 1000 - Date.now()));
} catch (error) {
    console.log('Token validation failed:');
    console.log('Error:', error.message);
    
    if (error.name === 'TokenExpiredError') {
        console.log('Token expired at:', new Date(error.expiredAt));
    } else if (error.name === 'JsonWebTokenError') {
        console.log('Token is malformed or invalid');
    }
}