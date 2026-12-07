FROM node:24-slim
WORKDIR /app

COPY package.json package-lock.json ./
# Dev dependencies included: tsx runs the TypeScript source.
RUN npm ci

COPY . .

EXPOSE 3000
CMD ["node_modules/.bin/tsx", "src/server.ts"]
