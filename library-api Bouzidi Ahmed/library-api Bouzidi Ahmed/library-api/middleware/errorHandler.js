
const errorHandler = (err, req, res, next) => {
  // Code de statut : utilise celui de l'erreur ou 500 par défaut
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Erreur interne du serveur';

  // ── Gestion des erreurs Mongoose spécifiques ─────────────────────────────

  // Erreur de cast (ex: ObjectId invalide dans l'URL)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Valeur invalide pour le champ ${err.path} : "${err.value}"`;
  }

  // Violation de contrainte unique (ex: email ou isbn déjà existant)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    statusCode = 409;
    message = `La valeur du champ "${field}" existe déjà. Veuillez utiliser une autre valeur.`;
  }

  // Erreur de validation Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Erreur JWT expiré
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expirée. Veuillez vous reconnecter.';
  }

  // Erreur JWT invalide
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token invalide. Veuillez vous reconnecter.';
  }

  // ── Construction de la réponse ───────────────────────────────────────────

  const response = {
    status: 'error',
    statusCode,
    message,
  };
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
