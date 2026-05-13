/**
 * validators/authValidator.js
 * Règles de validation express-validator pour les routes d'authentification.
 * Retourne les erreurs avec le code HTTP 422 (Unprocessable Entity).
 */

const { body, validationResult } = require('express-validator');

/**
 * Middleware utilitaire : vérifie le résultat des validations.
 * Si des erreurs existent, retourne un 422 avec le tableau d'erreurs.
 * Sinon, passe au controller suivant.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      status: 'error',
      message: 'Erreur de validation',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Règles de validation pour POST /api/auth/register
 * - name  : non vide, min 2 caractères
 * - email : format email valide
 * - password : min 8 caractères
 */
const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Le nom est obligatoire')
    .isLength({ min: 2 })
    .withMessage('Le nom doit contenir au moins 2 caractères'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage("L'email est obligatoire")
    .isEmail()
    .withMessage('Format email invalide')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est obligatoire')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères'),

  validate, // Middleware de vérification finale
];

/**
 * Règles de validation pour POST /api/auth/login
 * - email   : format email valide
 * - password: non vide
 */
const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage("L'email est obligatoire")
    .isEmail()
    .withMessage('Format email invalide')
    .normalizeEmail(),

  body('password').notEmpty().withMessage('Le mot de passe est obligatoire'),

  validate,
];

module.exports = { registerValidator, loginValidator };
