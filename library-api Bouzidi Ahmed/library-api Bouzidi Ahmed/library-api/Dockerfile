# ── Stage 1 : Image de base ──────────────────────────────────────────────────
# Utilisation de l'image officielle Node.js 20 Alpine (légère ~50MB vs ~200MB)
FROM node:20-alpine

# Métadonnées de l'image
LABEL maintainer="library-api"
LABEL description="API REST de gestion de bibliothèque"

# ── Répertoire de travail dans le conteneur ───────────────────────────────────
WORKDIR /app

# ── Copie des fichiers de dépendances en premier (optimisation du cache Docker)
# Si package.json n'a pas changé, Docker réutilise le cache npm install
COPY package*.json ./

# ── Installation des dépendances de production uniquement ────────────────────
RUN npm install --omit=dev && npm cache clean --force

# ── Copie du code source ──────────────────────────────────────────────────────
# Le .dockerignore exclut node_modules, .env, *.log
COPY . .

# ── Port exposé par le conteneur ─────────────────────────────────────────────
EXPOSE 5000

# ── Utilisateur non-root pour la sécurité ────────────────────────────────────
USER node

# ── Commande de démarrage ─────────────────────────────────────────────────────
CMD ["node", "server.js"]
