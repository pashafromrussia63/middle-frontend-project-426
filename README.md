# Интернет-магазин комплектующих для ПК

[![hexlet-check](https://github.com/pashafromrussia63/middle-frontend-project-426/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/pashafromrussia63/middle-frontend-project-426/actions)

## Прод

https://middle-frontend-project-426-quwh.onrender.com

## Мониторинг

Ошибка бэкенда в Sentry:

![Backend Sentry event](docs/sentry-backend.png)

Ошибка фронтенда в Sentry:

![Frontend Sentry event](docs/sentry-frontend.png)

## О проекте

Учебный интернет-магазин комплектующих для ПК. Реализованы регистрация и авторизация, главная с промо-блоками, каталог с фильтрами и пагинацией, карточка товара, корзина на `localStorage`, оформление заказа и личный кабинет с историей заказов.

API спроектирован через TypeSpec → OpenAPI; из контракта генерируются Zod-схемы бэкенда и типы фронтенда. Приложение собирается в Docker-образ и деплоится на Render.

## Стек

- TypeScript
- Бэкенд: Fastify, PostgreSQL, Zod, Sentry
- Фронтенд: React, Vite, React Router, Sentry
- Контракт: TypeSpec, OpenAPI
- Тесты: Playwright (E2E)
- Деплой: Docker, Render

## Установка

```bash
git clone https://github.com/pashafromrussia63/middle-frontend-project-426.git
cd middle-frontend-project-426
npm ci
docker compose up -d
```

## Запуск

```bash
export DATABASE_URL=postgres://app:app@localhost:5432/app
export JWT_SECRET=dev-secret-change-me

npm run dev:backend   # http://localhost:3000
npm run dev:frontend  # http://localhost:5173
```

## Контракт API

Из `spec/main.tsp` (TypeSpec) генерируются:

- `openapi.yaml` - спецификация OpenAPI
- `frontend/src/api-types.ts` - типы фронтенда
- `backend/src/schemas.ts` - Zod-схемы бэкенда

```bash
npm run spec
```

## Тесты

```bash
npm run test:e2e
```

