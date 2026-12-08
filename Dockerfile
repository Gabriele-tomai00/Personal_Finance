FROM node:20-alpine
WORKDIR /app

COPY server/package.json server/package-lock.json* ./server/
RUN npm install --omit=dev --prefix server

COPY server/server.js ./server/
COPY public ./public

EXPOSE 3000
CMD ["node", "server/server.js"]
