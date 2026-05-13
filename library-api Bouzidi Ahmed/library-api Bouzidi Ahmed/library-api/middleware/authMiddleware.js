

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    // Extraction du token depuis le header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: 'Accès refusé. Aucun token fourni.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Vérification et décodage du token JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Récupération de l'utilisateur en base (vérifie qu'il existe toujours)
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: "Token valide mais l'utilisateur n'existe plus.",
      });
    }

    // Attache l'utilisateur à la requête pour les controllers suivants
    req.user = user;
    next();
  } catch (error) {
    // Transmet l'erreur JWT au middleware global (TokenExpiredError, JsonWebTokenError...)
    next(error);
  }
};

/**
 * Middleware factory restrictTo :
 * Retourne un middleware qui vérifie que req.user.role fait partie des rôles autorisés.
 * Doit être utilisé APRÈS protect.
 *
 * Exemple d'usage : restrictTo('admin') ou restrictTo('admin', 'moderator')
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `Accès refusé. Rôle "${req.user.role}" non autorisé pour cette action.`,
      });
    }
    next();
  };
};

module.exports = { protect, restrictTo };
