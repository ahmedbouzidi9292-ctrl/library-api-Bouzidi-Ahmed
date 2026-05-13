
const Book = require('../models/Book');

const getAllBooks = async (req, res, next) => {
  try {
    const { genre, available, page = 1, limit = 10 } = req.query;

    // Construction du filtre dynamique
    const filter = {};

    if (genre) {
      filter.genre = genre;
    }

    if (available !== undefined) {
      // Conversion de la chaîne 'true'/'false' en booléen
      filter.available = available === 'true';
    }

    // Calcul de la pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Exécution parallèle : récupération des livres + comptage total
    const [books, total] = await Promise.all([
      Book.find(filter)
        .populate('addedBy', 'name email') // Jointure avec le modèle User
        .sort({ createdAt: -1 }) // Du plus récent au plus ancien
        .skip(skip)
        .limit(limitNum),
      Book.countDocuments(filter),
    ]);

    res.status(200).json({
      status: 'success',
      results: books.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        hasNextPage: pageNum < Math.ceil(total / limitNum),
        hasPrevPage: pageNum > 1,
      },
      data: books,
    });
  } catch (error) {
    next(error);
  }
};


const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id).populate('addedBy', 'name email');

    if (!book) {
      return res.status(404).json({
        status: 'error',
        message: `Aucun livre trouvé avec l'ID ${req.params.id}`,
      });
    }

    res.status(200).json({
      status: 'success',
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

const createBook = async (req, res, next) => {
  try {
    const { title, author, isbn, genre, available, publishedAt } = req.body;

    const book = await Book.create({
      title,
      author,
      isbn,
      genre,
      available,
      publishedAt,
      addedBy: req.user.id, // Injecté par le middleware protect
    });

    // Populate pour retourner les infos de l'ajouteur
    await book.populate('addedBy', 'name email');

    res.status(201).json({
      status: 'success',
      message: 'Livre créé avec succès',
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    // Champs autorisés à la mise à jour (on exclut addedBy)
    const allowedUpdates = ['title', 'author', 'isbn', 'genre', 'available', 'publishedAt'];
    const updates = {};

    // Filtrage des champs reçus pour n'autoriser que ceux de la liste
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: updates }, // Mise à jour partielle sans écraser les champs non fournis
      { new: true, runValidators: true } // Retourne le doc mis à jour + valide les données
    ).populate('addedBy', 'name email');

    if (!book) {
      return res.status(404).json({
        status: 'error',
        message: `Aucun livre trouvé avec l'ID ${req.params.id}`,
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Livre mis à jour avec succès',
      data: book,
    });
  } catch (error) {
    next(error);
  }
};
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 'error',
        message: `Aucun livre trouvé avec l'ID ${req.params.id}`,
      });
    }

    // 204 No Content : succès sans corps de réponse
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const getBookStats = async (req, res, next) => {
  try {
    // Agrégation : répartition par genre
    const genreStats = await Book.aggregate([
      {
        $group: {
          _id: '$genre',          // Groupe par genre
          count: { $sum: 1 },     // Compte le nombre de livres par genre
          available: {
            $sum: { $cond: ['$available', 1, 0] }, // Livres disponibles par genre
          },
        },
      },
      { $sort: { count: -1 } }, // Du genre le plus représenté au moins
    ]);

    // Total global
    const totalBooks = await Book.countDocuments();
    const totalAvailable = await Book.countDocuments({ available: true });

    const availabilityRate =
      totalBooks > 0 ? ((totalAvailable / totalBooks) * 100).toFixed(2) : 0;

    res.status(200).json({
      status: 'success',
      data: {
        totalBooks,
        totalAvailable,
        totalUnavailable: totalBooks - totalAvailable,
        availabilityRate: `${availabilityRate}%`,
        byGenre: genreStats.map((g) => ({
          genre: g._id || 'Non classé',
          count: g.count,
          available: g.available,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, deleteBook, getBookStats };
