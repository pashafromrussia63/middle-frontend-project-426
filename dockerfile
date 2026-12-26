FROM node:20-alpine AS build
WORKDIR /app

ARG VITE_SENTRY_DSN
ENV VITE_SENTRY_DSN=$VITE_SENTRY_DSN

COPY package*.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci

COPY . .
RUN npm run build

RUN rm -rf node_modules/.bin/tsc node_modules/.bin/tsx node_modules/.bin/vite \
           node_modules/typescript node_modules/tsx node_modules/vite \
           node_modules/@vitejs node_modules/rollup node_modules/esbuild

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/package.json ./
COPY --from=build /app/backend/package.json backend/
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/backend/dist ./backend/dist

EXPOSE 3000
CMD ["node", "--import", "./backend/dist/instrument.js", "backend/dist/server.js"]