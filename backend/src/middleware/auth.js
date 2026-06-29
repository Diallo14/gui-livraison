const jwt = require('jsonwebtoken');
require('dotenv').config();

// Vérifie que l'utilisateur est authentifié (token JWT valide)
exports.authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Accès refusé. Token manquant.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, email }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token invalide ou expiré.' });
  }
};

// Vérifie que l'utilisateur a un des rôles autorisés
// Usage: authorize('commercant', 'admin')
exports.authorize = (...rolesAutorises) => {
  return (req, res, next) => {
    if (!req.user || !rolesAutorises.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Accès refusé. Vous n\'avez pas les droits nécessaires.'
      });
    }
    next();
  };
};
