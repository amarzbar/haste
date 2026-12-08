FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install
COPY . .
RUN pnpm exec tsc --noEmit && pnpm exec vite build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
RUN npm install --omit=dev --no-package-lock express@4 web-push@3 node-cron@3
COPY server ./server
COPY --from=build /app/dist ./dist
VOLUME ["/app/data"]
EXPOSE 3014
CMD ["node", "server/index.js"]
