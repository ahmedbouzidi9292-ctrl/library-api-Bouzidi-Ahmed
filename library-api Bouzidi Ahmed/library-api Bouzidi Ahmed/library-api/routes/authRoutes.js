
const express = require('express');
const router = express.Router();

const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { registerValidator, loginValidator } = require('../validators/authValidator');

// POST /api/auth/register — Inscription (validation + controller)
router.post('/register', registerValidator, register);

// POST /api/auth/login — Connexion (validation + controller)
router.post('/login', loginValidator, login);

// GET /api/auth/me — Profil de l'utilisateur connecté (protégé)
router.get('/me', protect, getMe);

module.exports = router;
