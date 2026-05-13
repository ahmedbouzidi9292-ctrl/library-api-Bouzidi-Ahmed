
const express = require('express');
const router = express.Router();

const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getBookStats,
} = require('../controllers/bookController');

const { protect, restrictTo } = require('../middleware/authMiddleware');
const { createBookValidator, updateBookValidator } = require('../validators/bookValidator');

// ── Route BONUS : stats — DOIT être avant /:id ─────────────────────────────
// GET /api/books/stats — Statistiques agrégées (admin seulement)
router.get('/stats', protect, restrictTo('admin'), getBookStats);

// ── Routes publiques ────────────────────────────────────────────────────────
// GET /api/books — Liste avec filtres et pagination
router.get('/', getAllBooks);

// GET /api/books/:id — Détail d'un livre
router.get('/:id', getBookById);

// ── Routes authentifiées ────────────────────────────────────────────────────
// POST /api/books — Créer un livre (utilisateur authentifié)
router.post('/', protect, createBookValidator, createBook);

// ── Routes admin seulement ──────────────────────────────────────────────────
// PUT /api/books/:id — Mettre à jour un livre (admin)
router.put('/:id', protect, restrictTo('admin'), updateBookValidator, updateBook);

// DELETE /api/books/:id — Supprimer un livre (admin)
router.delete('/:id', protect, restrictTo('admin'), deleteBook);

module.exports = router;
