/**
 * models/Book.js
 * Modèle Mongoose pour les livres de la bibliothèque.
 * Inclut un index sur isbn pour optimiser les recherches et garantir l'unicité.
 */

const mongoose = require('mongoose');

/**
 * Schéma livre :
 * - title      : Titre (obligatoire)
 * - author     : Auteur (obligatoire)
 * - isbn       : Identifiant unique du livre (indexé)
 * - genre      : Catégorie parmi une liste définie
 * - available  : Disponibilité (true par défaut)
 * - addedBy    : Référence à l'utilisateur qui a ajouté le livre
 * - publishedAt: Année de publication (entier à 4 chiffres)
 */
const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est obligatoire'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, "L'auteur est obligatoire"],
      trim: true,
    },
    isbn: {
      type: String,
      required: [true, "L'ISBN est obligatoire"],
      unique: true,
      trim: true,
    },
    genre: {
      type: String,
      enum: {
        values: ['roman', 'sci-fi', 'histoire', 'technique', 'autre'],
        message: 'Genre invalide. Valeurs acceptées : roman, sci-fi, histoire, technique, autre',
      },
    },
    available: {
      type: Boolean,
      default: true,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Référence au modèle User
      required: [true, "L'ajouteur est obligatoire"],
    },
    publishedAt: {
      type: Number, // Année de publication (ex: 2023)
    },
  },
  {
    timestamps: true, // Ajoute createdAt et updatedAt automatiquement
  }
);

// Index sur isbn pour accélérer les recherches par ISBN (déjà unique = index automatique)
bookSchema.index({ isbn: 1 });

// Index secondaire pour les filtres fréquents
bookSchema.index({ genre: 1, available: 1 });

module.exports = mongoose.model('Book', bookSchema);
