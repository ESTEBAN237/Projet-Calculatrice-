
FROM node:20


WORKDIR /app


COPY API/package*.json ./

RUN npm install

COPY API/ .


EXPOSE 3000

CMD ["node", "App.js"]
