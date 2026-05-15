FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN mkdir -p storage/uploads
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
