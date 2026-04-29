# Candidate Tracker

Candidate Tracker is a monorepo take-home implementation built with TypeScript, React, Fastify, and PostgreSQL.

## Stack

- `apps/api`: Fastify 4, Zod, Drizzle ORM, PostgreSQL
- `apps/web`: React 18, React Router, TanStack Query, Recharts
- `packages/shared`: shared Zod schemas and inferred TypeScript types

## Project Structure

```text
candidate-tracker/
|-- apps/
|   |-- api/
|   `-- web/
|-- packages/
|   `-- shared/
|-- package.json
`-- README.md
```

## Running Locally

The project is configured to run with the defaults from the challenge brief, so it will work even before copying the example env files.

1. Install dependencies

```bash
npm install
```

2. Start PostgreSQL

```bash
docker compose up -d
```

3. Run migrations and seed data

```bash
npm run db:migrate
npm run db:seed
```

4. Start the API on port `3001`

```bash
npm run dev --workspace=apps/api
```

5. Start the web app on port `5173`

```bash
npm run dev --workspace=apps/web
```

6. Run the test suite

```bash
npm test
```

## Environment Variables

Example files are included at:

- `apps/api/.env.example`
- `apps/web/.env.example`

The app defaults to these same values when env vars are not set:

```bash
# apps/api
DATABASE_URL=postgresql://postgres:123456@127.0.0.1:5432/candidate_tracker
TEST_DATABASE_URL=postgresql://postgres:123456@127.0.0.1:5432/candidate_tracker_test
PORT=3001
NODE_ENV=development


# apps/web
VITE_API_URL=http://localhost:3001
```

## Architectural Decisions

- Shared Zod schemas live in `packages/shared` and are imported by both apps. The API uses them for request and response validation, and the frontend uses them for form payload and response typing.
- The applications list search is implemented as a server-side SQL `INNER JOIN` between `applications` and `candidates`, with all search and filter terms sent as query parameters.
- Candidate soft deletes are enforced consistently across candidate listings, application listings, application lookups, dashboard metrics, and candidate selection for application forms.
- Migrations are committed as SQL files in `apps/api/drizzle`. Runtime migration execution uses a small deterministic runner over those committed files so `npm run db:migrate` applies exactly the checked-in SQL.
- Frontend validation uses the shared schemas plus field-level blur validation so the browser and API enforce the same rules.

## Challenge Interpretations

- Applications use hard delete. The brief allows either hard or soft delete for this entity.
- `hired_this_month` counts applications currently in the `hired` status whose `updated_at` falls inside the current UTC month.
- `rejection_rate` is calculated as `rejected applications / total active applications * 100`.
- When a candidate is soft-deleted, their linked applications are excluded from application listings and dashboard aggregates so deleted candidates do not surface through related views.

## What I Would Improve With More Time

- Add frontend component tests around the candidate and application forms.
- Add optimistic UI updates for deletes and status changes.
- Add success toasts for create, update, and delete actions.

## Anything That Does Not Work

- Nothing is intentionally left incomplete in the application itself.
- On machines that already have another PostgreSQL instance bound to host port `5432`, Docker may start successfully while the app still reaches the wrong database from `localhost`. In that case, stop the conflicting local Postgres instance or override `DATABASE_URL` with an open host port.
- If `npm run db:migrate` fails with `password authentication failed for user "dev"` right after `docker compose up -d`, there are two common causes:
  1. Another local PostgreSQL service is already answering on host port `5432`, so the app is not actually reaching the Docker container.
  2. The Docker volume was initialized earlier with different credentials.
  Stop the conflicting local PostgreSQL service first. If the problem still persists, run `docker compose down -v`, then `docker compose up -d`, and rerun migrations and seed.
