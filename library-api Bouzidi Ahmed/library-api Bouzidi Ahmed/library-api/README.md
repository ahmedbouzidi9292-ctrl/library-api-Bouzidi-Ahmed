# 📚 Library API

API REST complète de gestion de bibliothèque construite avec **Node.js**, **Express.js** et **MongoDB**, suivant l'architecture **MVC**.

---

## 🚀 Fonctionnalités

- ✅ Authentification JWT (inscription, connexion, profil)
- ✅ CRUD complet sur les livres
- ✅ Contrôle d'accès par rôles (`user` / `admin`)
- ✅ Filtrage par genre et disponibilité
- ✅ Pagination (page / limit)
- ✅ Validation des entrées avec `express-validator`
- ✅ Gestion globale des erreurs
- ✅ Statistiques via agrégation MongoDB (admin)
- ✅ Conteneurisation Docker

---

## 🗂️ Structure du projet

```
library-api/
├── config/
│   └── db.js                 # Connexion MongoDB via Mongoose
├── controllers/
│   ├── authController.js     # Logique register / login / profil
│   └── bookController.js     # Logique CRUD livres + stats
├── middleware/
│   ├── authMiddleware.js     # protect + restrictTo (JWT)
│   └── errorHandler.js       # Middleware global d'erreurs
├── models/
│   ├── User.js               # Modèle utilisateur (bcrypt hook)
│   └── Book.js               # Modèle livre (index isbn)
├── routes/
│   ├── authRoutes.js         # /api/auth/*
│   └── bookRoutes.js         # /api/books/*
├── validators/
│   ├── authValidator.js      # Validation register / login
│   └── bookValidator.js      # Validation create / update livre
├── .env.example              # Template variables d'environnement
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── server.js                 # Point d'entrée
```

---

## ⚙️ Installation et démarrage

### Prérequis

- Node.js >= 18
- MongoDB (local ou Atlas)
- Git

### 1. Cloner et initialiser

```bash
git clone https://github.com/votre-username/library-api.git
cd library-api
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer l'environnement

```bash
cp .env.example .env
# Éditez .env avec vos valeurs
```

### 4. Démarrer en développement

```bash
npm run dev
```

### 5. Démarrer avec Docker

```bash
docker-compose up --build
```

---

## 📡 Endpoints de l'API

### Auth

| Méthode | Route                | Accès  | Description            |
|---------|----------------------|--------|------------------------|
| POST    | /api/auth/register   | Public | Créer un compte        |
| POST    | /api/auth/login      | Public | Se connecter           |
| GET     | /api/auth/me         | Auth   | Profil connecté        |

### Books

| Méthode | Route              | Accès  | Description                          |
|---------|--------------------|--------|--------------------------------------|
| GET     | /api/books         | Public | Liste avec filtres et pagination     |
| GET     | /api/books/:id     | Public | Détail d'un livre                    |
| POST    | /api/books         | Auth   | Créer un livre                       |
| PUT     | /api/books/:id     | Admin  | Mettre à jour un livre               |
| DELETE  | /api/books/:id     | Admin  | Supprimer un livre                   |
| GET     | /api/books/stats   | Admin  | Statistiques agrégées                |

### Filtres disponibles (GET /api/books)

```
?genre=roman
?available=true
?page=1&limit=10
?genre=sci-fi&available=true&page=2&limit=5
```

---

## 🔐 Authentification

Toutes les routes protégées nécessitent un header :

```
Authorization: Bearer <votre_token_jwt>
```

---

## 📦 Variables d'environnement

| Variable       | Description                        | Exemple                        |
|----------------|------------------------------------|--------------------------------|
| PORT           | Port d'écoute                      | 5000                           |
| MONGO_URI      | URI MongoDB                        | mongodb://localhost:27017/library |
| JWT_SECRET     | Clé secrète JWT                    | un_secret_tres_long            |
| JWT_EXPIRES_IN | Durée validité token               | 7d                             |
| NODE_ENV       | Environnement                      | development / production       |

---

## 🌿 Stratégie de branching (Git Flow simplifié)

- **`main`** : Branche de production, stable. Jamais de commits directs — uniquement via Pull Request depuis `develop`.
- **`develop`** : Branche d'intégration principale. Toutes les features y convergent avant la mise en production.
- **`feature/*`** : Branches de fonctionnalités créées depuis `develop` (ex: `feature/auth`, `feature/books-crud`). Fusionnées via PR dans `develop` une fois terminées.

---

## 🛠️ Technologies utilisées

| Technologie        | Rôle                                      |
|--------------------|-------------------------------------------|
| Node.js            | Runtime JavaScript côté serveur           |
| Express.js         | Framework web HTTP                        |
| MongoDB            | Base de données NoSQL orientée documents  |
| Mongoose           | ODM (Object Document Mapper) pour MongoDB |
| JSON Web Token     | Authentification stateless par token      |
| bcryptjs           | Hachage sécurisé des mots de passe        |
| express-validator  | Validation et sanitisation des entrées    |
| dotenv             | Chargement des variables d'environnement  |
| cors               | Gestion du Cross-Origin Resource Sharing  |
| nodemon            | Rechargement automatique en développement |
| Docker             | Conteneurisation de l'application         |

---

## 📝 Codes HTTP utilisés

| Code | Signification                       |
|------|-------------------------------------|
| 200  | OK                                  |
| 201  | Créé avec succès                    |
| 204  | Supprimé (sans contenu)             |
| 400  | Requête invalide                    |
| 401  | Non authentifié                     |
| 403  | Accès refusé (rôle insuffisant)     |
| 404  | Ressource non trouvée               |
| 409  | Conflit (email/ISBN déjà existant)  |
| 422  | Erreur de validation                |
| 500  | Erreur interne du serveur           |

---

## 📄 Licence

MIT
