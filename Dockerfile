FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY server.js ./
COPY public ./public
ENV PORT=5600
EXPOSE 5600
CMD ["node", "server.js"]
