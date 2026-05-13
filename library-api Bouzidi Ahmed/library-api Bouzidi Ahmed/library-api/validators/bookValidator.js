/**
 * validators/bookValidator.js
 * Règles de validation express-validator pour les routes de livres.
 * Retourne les erreurs avec le code HTTP 422 (Unprocessable Entity).
 */

const { body, validationResult } = require('express-validator');

/**
 * Middleware utilitaire : vérifie le résultat des validations.
 * Retourne un 422 avec tableau d'erreurs si des champs sont invalides.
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
 * Règles de validation pour POST /api/books (création)
 * - title      : non vide
 * - author     : non vide
 * - isbn       : non vide
 * - publishedAt: entier à 4 chiffres (optionnel mais valide si fourni)
 * - genre      : doit être dans la liste autorisée (optionnel)
 */
const createBookValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Le titre est obligatoire'),

  body('author')
    .trim()
    .notEmpty()
    .withMessage("L'auteur est obligatoire"),

  body('isbn')
    .trim()
    .notEmpty()
    .withMessage("L'ISBN est obligatoire"),

  body('publishedAt')
    .optional()
    .isInt({ min: 1000, max: 9999 })
    .withMessage("L'année de publication doit être un entier à 4 chiffres")
    .toInt(),

  body('genre')
    .optional()
    .isIn(['roman', 'sci-fi', 'histoire', 'technique', 'autre'])
    .withMessage('Genre invalide. Valeurs acceptées : roman, sci-fi, histoire, technique, autre'),

  body('available')
    .optional()
    .isBoolean()
    .withMessage('Le champ available doit être un booléen')
    .toBoolean(),

  validate,
];

/**
 * Règles de validation pour PUT /api/books/:id (mise à jour partielle)
 * Tous les champs sont optionnels mais doivent être valides s'ils sont fournis.
 */
const updateBookValidator = [
  body('title').optional().trim().notEmpty().withMessage('Le titre ne peut pas être vide'),

  body('author').optional().trim().notEmpty().withMessage("L'auteur ne peut pas être vide"),

  body('isbn').optional().trim().notEmpty().withMessage("L'ISBN ne peut pas être vide"),

  body('publishedAt')
    .optional()
    .isInt({ min: 1000, max: 9999 })
    .withMessage("L'année de publication doit être un entier à 4 chiffres")
    .toInt(),

  body('genre')
    .optional()
    .isIn(['roman', 'sci-fi', 'histoire', 'technique', 'autre'])
    .withMessage('Genre invalide'),

  body('available')
    .optional()
    .isBoolean()
    .withMessage('Le champ available doit être un booléen')
    .toBoolean(),

  validate,
];

module.exports = { createBookValidator, updateBookValidator };
