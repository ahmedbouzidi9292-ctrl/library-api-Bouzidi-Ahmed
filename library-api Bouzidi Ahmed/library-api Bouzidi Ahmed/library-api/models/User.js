/**
 * models/User.js
 * Modèle Mongoose pour les utilisateurs.
 * Inclut un hook pre-save pour hacher automatiquement le mot de passe avec bcryptjs.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Schéma utilisateur :
 * - name     : Nom complet (obligatoire, min 2 caractères)
 * - email    : Adresse email unique en minuscules
 * - password : Mot de passe haché (non retourné par défaut via select: false)
 * - role     : Rôle de l'utilisateur ('user' ou 'admin')
 * - createdAt: Date de création automatique
 */
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true,
    minlength: [2, 'Le nom doit contenir au moins 2 caractères'],
  },
  email: {
    type: String,
    required: [true, "L'email est obligatoire"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Format email invalide'],
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
    select: false, // Jamais retourné dans les requêtes par défaut
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Hook pre-save : hache le mot de passe avant chaque enregistrement
 * uniquement si le champ password a été modifié (évite le double hachage).
 */
userSchema.pre('save', async function (next) {
  // Si le mot de passe n'a pas été modifié, on passe au middleware suivant
  if (!this.isModified('password')) return next();

  // Hachage avec un salt de 12 rounds (bon compromis sécurité/performance)
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);

  next();
});

/**
 * Méthode d'instance : compare un mot de passe en clair avec le hash stocké.
 * Utilisée dans authController lors du login.
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
