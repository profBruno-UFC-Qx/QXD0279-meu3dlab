FROM node:24-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Vite reads VITE_API_URL from .env and writes it into the built files.
RUN npm run build-only

EXPOSE 5173
# Serves the built files; unknown paths load the app (the router uses history mode).
CMD ["node_modules/.bin/vite", "preview", "--host", "--port", "5173", "--strictPort"]
