FROM node:20-slim
WORKDIR /app
COPY bot.js .
USER node
CMD ["node", "bot.js"]
