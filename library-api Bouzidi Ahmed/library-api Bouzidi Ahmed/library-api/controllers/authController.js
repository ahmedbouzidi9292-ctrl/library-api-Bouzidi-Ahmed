
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Génère un token JWT contenant l'id et le rôle de l'utilisateur.
 * @param {Object} user - Document utilisateur Mongoose
 * @returns {string} Token JWT signé
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role }, // Payload du token
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Vérification si l'email est déjà utilisé
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Cet email est déjà utilisé. Veuillez vous connecter.',
      });
    }

    // Création de l'utilisateur (le hook pre-save hache automatiquement le password)
    const user = await User.create({
      name,
      email,
      password,
      // On n'accepte pas le rôle 'admin' via l'API publique par sécurité
      role: role === 'admin' ? 'user' : 'user',
    });

    // Génération du token JWT
    const token = generateToken(user);

    // Réponse sans le mot de passe
    res.status(201).json({
      status: 'success',
      message: 'Compte créé avec succès',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error); // Transmission au middleware global d'erreurs
  }
};

/**
 * POST /api/auth/login
 * Connexion d'un utilisateur existant.
 * - Vérifie l'existence de l'email
 * - Compare le mot de passe avec le hash bcrypt
 * - Retourne un token JWT valide
 * Codes HTTP : 200 (succès), 400 (email manquant), 401 (credentials invalides)
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Récupération de l'utilisateur avec le mot de passe (select: false par défaut)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Email ou mot de passe incorrect.',
      });
    }

    // Comparaison du mot de passe via la méthode d'instance définie dans le modèle
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Email ou mot de passe incorrect.',
      });
    }

    // Génération du token JWT
    const token = generateToken(user);

    res.status(200).json({
      status: 'success',
      message: 'Connexion réussie',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Retourne le profil de l'utilisateur authentifié (protégé par middleware protect).
 */
const getMe = async (req, res, next) => {
  try {
    // req.user est attaché par le middleware protect
    res.status(200).json({
      status: 'success',
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
