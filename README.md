# NestJS Boilerplate

A clean, bare, out-of-the-box NestJS + PostgreSQL + TypeORM starter template using `npm`.

## Features
- **NestJS 10** with TypeScript
- **PostgreSQL + TypeORM** (`autoLoadEntities`, `migrationsRun`, `tsx` CLI)
- **Joi environment validation** (`src/libs/helpers/env.validator.ts`)
- **Standardized API responses & errors** (`HttpResponse`, `ErrorHelper`, `TransformInterceptor`, `HttpExceptionFilter`)
- **Pagination DTOs & BaseTable entity** (`uuid`, `timestamptz` audit/soft-delete columns)
- **Guards & Decorators** (`JwtAuthGuard`, `RoleGuard`, `@Roles`, `@CurrentUser`, `@Match`, file upload decorators)
- **Health Check** (`GET /api/v1/health` via `@nestjs/terminus`)
- **Mailer Module** (`@nestjs-modules/mailer` + EJS templates + `POST /api/v1/mail/test` demo endpoint)
- **Husky + lint-staged + ESLint + Prettier**

## Getting Started

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your local values:
   ```bash
   cp .env.example .env
   ```
3. Run the application in development mode:
   ```bash
   npm run start:dev
   ```

## Database Migrations

- **Create a blank migration:**
  ```bash
  npm run migration:create src/migrations/MigrationName
  ```
- **Generate a migration from entity changes:**
  ```bash
  npm run migration:generate src/migrations/MigrationName
  ```
- **Run pending migrations:**
  ```bash
  npm run migration:run
  ```
- **Revert the last migration:**
  ```bash
  npm run migration:revert
  ```
