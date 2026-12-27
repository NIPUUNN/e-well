FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev
COPY . .
EXPOSE 5000
CMD ["sh", "-c", "node setup_db.js && node seed.js && node server.js"]
