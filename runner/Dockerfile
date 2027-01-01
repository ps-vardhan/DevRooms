FROM node:20-alpine

RUN apk add --no-cache python3 g++ openjdk17-jdk

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js ./

EXPOSE 4000
CMD ["node", "server.js"]
