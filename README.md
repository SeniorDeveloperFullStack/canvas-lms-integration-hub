# Canvas LMS Integration Hub

Canvas LMS Integration Hub is a production-style full-stack portfolio project for demonstrating how a school-facing admin tool can integrate with Canvas LMS, persist normalized data in PostgreSQL, and run background synchronization through AWS Lambda.

The current milestone focuses on a clean Next.js admin dashboard shell. Real Canvas API calls and AWS workers are intentionally deferred so the app has a solid interface and data model foundation first.

## Tech Stack

- Next.js 14 with the App Router
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- AWS Lambda sync workers, planned
- Canvas API integration, planned

## Current Features

- Admin dashboard layout with responsive sidebar navigation
- Pages for Dashboard, Canvas Connection, Courses, Users, Enrollments, Sync Logs, and Settings
- Reusable UI components for page headers, stat cards, status panels, and data tables
- Placeholder Canvas data for realistic dashboard flow
- Prisma schema for Canvas connections, courses, users, enrollments, and sync logs
- TypeScript seed data for local development
- Environment example for PostgreSQL and future Canvas credentials

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` to view the dashboard.

## Database

The Prisma schema is defined in `prisma/schema.prisma` and expects a PostgreSQL database URL in `DATABASE_URL`.

Create `.env` from `.env.example` and point `DATABASE_URL` at a PostgreSQL database:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/canvas_hub?schema=public"
```

After configuring PostgreSQL, generate the Prisma client and run a migration:

```bash
npm run prisma:generate
npm run prisma:migrate
```

Seed the database with sample Canvas connection, course, user, enrollment, and sync log records:

```bash
npm run db:seed
```

The seed uses local sample data only. It does not call the real Canvas API.

## Roadmap

1. Add a Canvas API client with typed request and response boundaries.
2. Persist Canvas courses, users, and enrollments through Prisma.
3. Add AWS Lambda sync workers for scheduled ingestion.
4. Store sync logs and retry metadata in PostgreSQL.
5. Add dashboard filters, detail pages, and operational error states.

## Portfolio Goal

This project is designed to show practical full-stack architecture: a polished admin UI, durable relational storage, external SaaS API integration, and cloud-based background processing.


