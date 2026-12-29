FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY client/package.json client/
COPY server/prisma/schema.prisma server/prisma/schema.prisma
RUN npm install -g npm@11.21.3 && npm ci --include=dev
COPY shared/ shared/
COPY server/ server/
RUN npm run build -w shared && npm run build -w server
ENV NODE_ENV=production
EXPOSE 4000
USER node
CMD ["sh","-c","npm run db:migrate && npm run start -w server"]
