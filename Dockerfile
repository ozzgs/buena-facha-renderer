FROM mcr.microsoft.com/playwright:v1.49.0-noble

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY server.js sceneTemplates.js previewUi.js ./
COPY audio ./audio

ENV NODE_ENV=production
ENV PORT=3000
ENV REEL_FPS=24

EXPOSE 3000

CMD ["node", "server.js"]
