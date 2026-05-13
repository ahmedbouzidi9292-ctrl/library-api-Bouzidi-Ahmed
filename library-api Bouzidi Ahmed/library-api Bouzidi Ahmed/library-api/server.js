
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const errorHandler = require('./middleware/errorHandler');


connectDB();
const app = express();

app.use(
  cors({
    origin:
      process.env.NODE_ENV === 'production'
        ? process.env.ALLOWED_ORIGINS
        : '*',

    methods: ['GET', 'POST', 'PUT', 'DELETE'],

    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Lecture JSON
app.use(express.json({ limit: '10kb' }));

// Lecture formulaires HTML
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: '📚 Library API is running successfully',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: '🟢 API Bibliothèque opérationnelle',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);

// Routes Books
app.use('/api/books', bookRoutes);

app.all('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `L'endpoint ${req.method} ${req.originalUrl} n'existe pas sur ce serveur.`,
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🚀 Serveur lancé sur le port ${PORT}`);
  console.log(`🌍 Environment : ${process.env.NODE_ENV}`);
  console.log(`📚 API URL : http://localhost:${PORT}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});

module.exports = app;