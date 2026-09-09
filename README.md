# Chronos

> A Jira-connected timesheet and project management dashboard built with React, NestJS, and PostgreSQL.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791?logo=postgresql)](https://www.postgresql.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vitejs.dev/)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Authentication Flow](#authentication-flow)
- [Data Sync Flow](#data-sync-flow)
- [Available Scripts](#available-scripts)
- [Branch Strategy](#branch-strategy)

---

## Overview

Chronos connects to your Jira workspace via OAuth 2.0 and gives you a unified view of your assigned tickets, time logs, and project health — all in one dashboard. It syncs your Jira worklogs into a local PostgreSQL database and presents them through an overview, timesheet, and tickets interface.

---

## Features

### Dashboard Overview
- Greeting with time-of-day context
- Ticket status summary cards: **To Do**, **In Progress**, **In Review**, **QA**, **Done**
- Visual status distribution bar across all projects
- Projects table with per-project ticket distribution and weekly time logged
- 7-day bar chart showing daily time logged with averages
- One-click sync to pull the latest data from Jira

### Timesheet
- Configurable date range (default 14 days, up to full history)
- Filter by individual project or view all at once
- Summary stats: total hours, daily average, ticket count, project count
- Grouped breakdown by project → ticket → day
- Per-day time columns with daily totals

### Tickets
- Full table of all Jira issues assigned to you
- Columns: Issue Key, Title, Status (color-coded), Last Updated
- Total assigned issue count

### Profile
- User info pulled from Jira
- Project affiliations
- Last sync timestamp

### Authentication
- Jira OAuth 2.0 login ("Continue with Jira")
- JWT issued post-login, stored in `localStorage`
- Refresh token stored in an HTTP-only cookie
- Auto-logout on token expiry

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.2 | UI framework |
| TypeScript | 6.0 | Type safety |
| Vite | 8.0 | Build tool and dev server |
| React Router DOM | 7.15 | Client-side routing |
| Ant Design | 6.4 | UI component library |
| Axios | 1.16 | HTTP client with interceptors |
| jwt-decode | 4.0 | JWT parsing |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| NestJS | 11.0 | Server framework |
| TypeScript | 5.7 | Type safety |
| PostgreSQL | 15+ | Relational database |
| pg | 8.21 | PostgreSQL driver (raw SQL) |
| Passport JWT | 4.0 | JWT authentication strategy |
| jsonwebtoken | 9.0 | JWT creation and verification |
| Axios | 1.16 | Jira REST API client |
| Swagger / OpenAPI | 11.4 | Auto-generated API docs |
| cookie-parser | 1.4 | Refresh token cookie handling |

---

## Architecture

```
chronos/
├── frontend/          React + Vite + TypeScript SPA
│   ├── Context API    Auth state, theme state
│   ├── Axios          Interceptors inject JWT on every request
│   └── React Router   Client-side page routing
│
└── backend/           NestJS REST API
    ├── Auth Module    Jira OAuth 2.0 + JWT issuance
    ├── Users Module   Profile endpoint
    ├── Projects Module  Jira sync engine
    ├── Tickets Module   Ticket listing
    ├── Overview Module  Dashboard stats aggregation
    ├── Timesheet Module Time log aggregation
    └── Database Service pg Pool connection management
```

The frontend and backend are independent applications in a pnpm monorepo. The backend proxies all Jira API calls and stores the results locally, so the frontend only ever talks to the Chronos API.

---

## Prerequisites

- **Node.js** v18 or higher
- **pnpm** v8 or higher (`npm install -g pnpm`)
- **PostgreSQL** 15 or higher (running locally on port 5432)
- A **Jira / Atlassian** account with an OAuth 2.0 app configured

### Setting up a Jira OAuth 2.0 App

1. Go to [developer.atlassian.com](https://developer.atlassian.com/console/myapps/) and create a new app.
2. Under **Authorization**, add OAuth 2.0 with the callback URL:
   ```
   http://localhost:3000/auth/jira/callback
   ```
3. Under **Permissions**, enable:
   - `read:me`
   - `read:jira-user`
   - `read:jira-work`
   - `offline_access`
4. Copy the **Client ID** and **Client Secret** — you will need them for the backend `.env`.

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd chronos
```

### 2. Install all dependencies

```bash
pnpm install
# or using npm:
npm run install:all
```

### 3. Configure environment variables

See the [Environment Variables](#environment-variables) section below.

### 4. Set up the database

See the [Database Setup](#database-setup) section below.

### 5. Start the application

```bash
# Run both frontend and backend concurrently
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:3000`.

---

## Environment Variables

### Backend — `backend/.env`

Create `backend/.env` by copying the example:

```bash
cp backend/.env.example backend/.env
```

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the NestJS server runs on | `3000` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | `your_password` |
| `DB_NAME` | PostgreSQL database name | `chronos` |
| `JIRA_CLIENT_ID` | Atlassian OAuth app Client ID | `abc123...` |
| `JIRA_CLIENT_SECRET` | Atlassian OAuth app Client Secret | `ATOAb...` |
| `JIRA_REDIRECT_URI` | OAuth callback URL (must match app config) | `http://localhost:3000/auth/jira/callback` |
| `JWT_SECRET` | Secret used to sign JWTs | `a-long-random-secret` |

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=chronos

JIRA_CLIENT_ID=your_jira_client_id
JIRA_CLIENT_SECRET=your_jira_client_secret
JIRA_REDIRECT_URI=http://localhost:3000/auth/jira/callback

JWT_SECRET=your_jwt_secret
```

### Frontend — `frontend/.env`

Create `frontend/.env` by copying the example:

```bash
cp frontend/.env.example frontend/.env
```

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend API | `http://localhost:3000` |

```env
VITE_API_BASE_URL=http://localhost:3000
```

---

## Database Setup

### 1. Create the database

Connect to your PostgreSQL instance and create the `chronos` database:

```sql
CREATE DATABASE chronos;
```

### 2. Create the schema

Run the following SQL to create the required tables:

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    username TEXT,
    jira_connected BOOLEAN DEFAULT FALSE,
    jira_cloud_id TEXT,
    last_synced_at TIMESTAMP
);

-- Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    jira_project_id TEXT NOT NULL,
    jira_project_key TEXT NOT NULL,
    jira_project_name TEXT NOT NULL,
    UNIQUE (user_id, jira_project_id)
);

-- Tickets
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    jira_issue_id TEXT UNIQUE NOT NULL,
    jira_issue_key TEXT NOT NULL,
    ticket_title TEXT,
    status TEXT CHECK (status IN ('TODO', 'IN_PROGRESS', 'IN_REVIEW', 'QA', 'DONE')),
    updated_at TIMESTAMP
);

-- Worklogs
CREATE TABLE worklogs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
    jira_worklog_id TEXT,
    work_date DATE NOT NULL,
    time_spent_second INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP,
    UNIQUE (ticket_id, work_date)
);
```

---

## Running the Application

### Development (both services)

```bash
npm run dev
```

### Frontend only

```bash
npm run dev:frontend
# or
cd frontend && npm run dev
```

### Backend only

```bash
npm run dev:backend
# or
cd backend && npm run start:dev
```

### Production build

```bash
# Build frontend
cd frontend && npm run build

# Build backend
cd backend && npm run build

# Start backend in production
cd backend && npm run start:prod
```

Serve the `frontend/dist/` directory with a static file server (nginx, Caddy, etc.) and ensure the backend is running and reachable from the frontend's `VITE_API_BASE_URL`.

---

## API Documentation

Interactive Swagger docs are available when the backend is running:

```
http://localhost:3000/api/docs
```

### Endpoints Summary

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/auth/jira` | — | Redirect to Atlassian OAuth |
| `GET` | `/auth/jira/callback` | — | OAuth callback (called by Atlassian) |
| `GET` | `/users/me` | JWT | Current user profile |
| `GET` | `/projects` | JWT | List user's synced projects |
| `POST` | `/projects/sync` | JWT | Sync tickets and worklogs from Jira |
| `GET` | `/tickets` | JWT | All assigned tickets |
| `GET` | `/overview/stats` | JWT | Ticket counts by status |
| `GET` | `/overview/projects` | JWT | Projects table with distribution and weekly time |
| `GET` | `/overview/time` | JWT | Last 7 days time per day |
| `GET` | `/timesheet` | JWT | Detailed timesheet data (`?range=14&projectId=all`) |

All protected endpoints require an `Authorization: Bearer <token>` header.

---

## Project Structure

```
chronos/
├── package.json               Root scripts (dev, install:all)
├── pnpm-workspace.yaml        pnpm monorepo config
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.tsx      Axios instance with JWT interceptor
│   │   ├── context/
│   │   │   ├── AuthContext.tsx   JWT auth state (login, logout, user)
│   │   │   └── ThemeContext.tsx  Light/dark mode toggle
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── OverviewPage.tsx
│   │   │   ├── TimesheetPage.tsx
│   │   │   ├── TicketsPage.tsx
│   │   │   └── ProfilePage.tsx
│   │   ├── components/        Reusable UI components
│   │   ├── layout/            Sidebar, topbar, shell
│   │   └── App.tsx            Router setup
│   ├── public/
│   ├── index.html
│   └── package.json
│
└── backend/
    ├── src/
    │   ├── main.ts            Entry point (Swagger, CORS, cookies)
    │   ├── app.module.ts      Root module
    │   ├── app.config.ts      Environment config object
    │   ├── auth/              Jira OAuth + JWT strategy
    │   ├── users/             /users/me endpoint
    │   ├── projects/          /projects + /projects/sync
    │   ├── tickets/           /tickets endpoint
    │   ├── overview/          /overview/* stats endpoints
    │   ├── timesheet/         /timesheet endpoint
    │   └── database/          pg Pool DatabaseService
    ├── test/
    └── package.json
```

---

## Authentication Flow

```
User                 Frontend              Backend              Atlassian
 |                      |                     |                     |
 |-- Click "Login" ---> |                     |                     |
 |                      |-- GET /auth/jira --> |                     |
 |                      |                     |-- 302 redirect ----> |
 |                      |                     |                     |
 |<--------------------------------------------- OAuth login page --|
 |-- Login & approve -->|                     |                     |
 |                      |                     |<-- callback + code--|
 |                      |                     |                     |
 |                      |                     |-- exchange code ---> |
 |                      |                     |<-- access_token -----|
 |                      |                     |                     |
 |                      |                     |-- fetch /myself ---> |
 |                      |                     |<-- user profile -----|
 |                      |                     |                     |
 |                      |                     | upsert user in DB   |
 |                      |                     | issue JWT           |
 |                      |<-- redirect with ?token=<JWT> ------------|
 |                      |                     |                     |
 |                      | store JWT in localStorage               |
 |<-- authenticated UI--|                     |                     |
```

All subsequent API calls include `Authorization: Bearer <JWT>` injected automatically by the Axios interceptor.

---

## Data Sync Flow

When a user clicks **Sync** (or **Refresh**):

1. **Frontend** sends `POST /projects/sync` with the JWT.
2. **Backend** calls Jira JQL search: `assignee = currentUser()` to fetch all assigned issues.
3. For each issue, backend fetches worklogs from `/issue/{id}/worklog`.
4. Jira statuses are mapped to internal states (in this order of precedence):
   - Contains `review` → `IN_REVIEW`
   - Contains `qa` / `test` → `QA`
   - Contains `progress` / `block` → `IN_PROGRESS`
   - Contains `done` / `closed` → `DONE`
   - Anything else (e.g. `To Do`, `Backlog`) → `TODO`
5. Data is upserted into `projects`, `tickets`, and `worklogs` tables using `ON CONFLICT` clauses.
6. Backend returns sync stats: projects synced, tickets synced, worklogs synced, last sync timestamp.
7. **Frontend** refetches all views to display updated data.

---

## Available Scripts

### Root

| Script | Description |
|---|---|
| `npm run dev` | Run frontend and backend concurrently |
| `npm run dev:frontend` | Run frontend dev server only |
| `npm run dev:backend` | Run backend dev server only |
| `npm run install:all` | Install dependencies for both workspaces |

### Frontend (`cd frontend`)

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server at `localhost:5173` |
| `npm run build` | TypeScript check + production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

### Backend (`cd backend`)

| Script | Description |
|---|---|
| `npm run start:dev` | Start NestJS with watch mode |
| `npm run start:debug` | Start with debugger attached |
| `npm run start:prod` | Start from compiled `dist/` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run test` | Run Jest unit tests |
| `npm run test:cov` | Run tests with coverage report |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run lint` | Run ESLint with auto-fix |
| `npm run format` | Run Prettier on `src/` and `test/` |

---

## Branch Strategy

| Branch | Purpose |
|---|---|
| `main` | Protected production branch |
| `dev` | Integration branch — merge features here first |
| `feature/*` | Individual feature branches |

All changes must go through Pull Requests. Feature branches should target `dev`, not `main` directly.

```
feature/my-feature  →  dev  →  main
```
