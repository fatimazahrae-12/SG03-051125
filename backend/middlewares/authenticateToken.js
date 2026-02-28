const User = require('../models/users.js');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.split(' ')[1];
  if (!token && req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) return res.status(401).json({ message: 'Token manquant' });


  jwt.verify(token, JWT_SECRET, async (err, decoded) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expiré' });
      }
      return res.status(403).json({ message: 'Token invalide' });
    }

    try {
      // Vérifie que l'utilisateur existe toujours
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json({ message: 'Compte supprimé ou inexistant' });
      }
      
      // Log for debugging
      console.log('User found in DB:', { 
        id: user._id, 
        name: user.name, 
        role: user.role, 
        memberId: user.memberId 
      });

      req.user = { 
        id: user._id, 
        name: user.name || 'Utilisateur', 
        role: user.role, 
        memberId: user.memberId 
      };
      next();

    } catch (dbError) {
      console.error('Erreur DB dans le middleware auth:', dbError.message);
      return res.status(500).json({ message: 'Erreur serveur' });
    }

  });

}

module.exports = { authenticateToken };