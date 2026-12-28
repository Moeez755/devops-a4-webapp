FROM node:18-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY server.js RESPONSE_DELAY ./
EXPOSE 3000
CMD ["npm", "start"]