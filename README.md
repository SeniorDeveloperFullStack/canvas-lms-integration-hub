# Canvas LMS Integration Hub

Canvas LMS Integration Hub is a production-style full-stack portfolio project for demonstrating how a school-facing admin tool can integrate with Canvas LMS, persist normalized LMS data, and run background synchronization workflows.

The app currently uses SQLite for local development. Mock Canvas sync remains available as the default fallback, and real Canvas API sync can be enabled with environment credentials.

## Tech Stack

- Next.js 14 with the App Router
- TypeScript
- Tailwind CSS
- Prisma
- SQLite for temporary local development
- PostgreSQL planned for production-style deployment
- AWS Lambda sync workers, planned
- Canvas API client

## Current Features

- Admin dashboard layout with responsive sidebar navigation
- Pages for Dashboard, Canvas Connection, Courses, Users, Enrollments, Sync Logs, and Settings
- Prisma models for Canvas connections, courses, users, enrollments, and sync logs
- Mock Canvas data generators and Sync Now flow
- Real Canvas API client with bearer auth, pagination, and friendly error handling
- Sync source selector for Mock or Real Canvas API mode

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Do not commit `.env`. It contains local database paths and Canvas API credentials.

Initialize the SQLite database and seed local mock data:

```bash
npx prisma db push
npm run db:seed
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` to view the dashboard.

## Environment Variables

Local development uses SQLite:

```bash
DATABASE_URL="file:./dev.db"
```

To enable real Canvas API sync, add your Canvas base URL and access token:

```bash
CANVAS_BASE_URL="https://your-school.instructure.com"
CANVAS_ACCESS_TOKEN="your_canvas_access_token"
```

The token is sent as a bearer token in server-side requests only. It is never shown in the UI.

## Sync Modes

Mock mode is the default and does not call Canvas:

```bash
curl -X POST "http://localhost:3000/api/sync/full?source=mock"
```

Real API mode calls Canvas using `CANVAS_BASE_URL` and `CANVAS_ACCESS_TOKEN`:

```bash
curl -X POST "http://localhost:3000/api/sync/full?source=real"
```

If real mode is selected without credentials, the API returns `Canvas credentials are not configured.` and writes a FAILED sync log.

Available sync endpoints:

```bash
POST /api/sync/courses?source=mock
POST /api/sync/users?source=mock
POST /api/sync/enrollments?source=mock
POST /api/sync/full?source=mock
POST /api/sync/courses?source=real
POST /api/sync/users?source=real
POST /api/sync/enrollments?source=real
POST /api/sync/full?source=real
```

## Database

The Prisma schema is defined in `prisma/schema.prisma`. The provider is currently SQLite for local development and should not be switched until the project moves back to PostgreSQL.

Useful commands:

```bash
npx prisma validate
npx prisma db push
npm run db:seed
npm run prisma:generate
```


## AWS Lambda Worker

A local Lambda-style Canvas sync worker lives in `src/workers/canvas-sync-lambda`. It lets sync jobs run outside the Next.js UI while reusing the same mock and real Canvas sync services.

Run the local worker test:

```bash
npm run lambda:test
```

The default local test runs a mock full sync:

```ts
handler({ syncType: "FULL", source: "mock" })
```

Real Canvas worker mode uses the same `CANVAS_BASE_URL` and `CANVAS_ACCESS_TOKEN` environment variables. AWS deployment is intentionally not implemented yet.
## Roadmap

1. Add production PostgreSQL configuration.
2. Move scheduled sync execution into AWS Lambda workers.
3. Add connection testing and credential status UI.
4. Add pagination/filtering for large Canvas datasets.
5. Add retry policy and structured sync error details.

## Portfolio Goal

This project shows practical full-stack architecture: a polished admin UI, durable relational storage, external SaaS API integration, and a path toward cloud-based background processing.

