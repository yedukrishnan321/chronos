# chronos

# Chronos

Chronos is a Jira-connected timesheet application.

## Monorepo Structure

```txt
frontend/   → React + Vite + TypeScript
backend/    → NestJS + Prisma + PostgreSQL
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

## Run Backend

```bash
cd backend
npm install
npm run start:dev
```

## Run Entire Monorepo

```bash
npm install
npm run dev
```

## Branch Strategy

main  → protected production branch
dev   → integration branch
feature/* → feature branches

All changes must go through Pull Requests.