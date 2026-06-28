# ReleaseCheck

ReleaseCheck is a single-page release checklist tool that helps developers track release progress. It includes a React frontend, Express REST API, and PostgreSQL database.

![ReleaseCheck mockup](./assets/mockup.png)

## Live demo

> **Update these URLs after deployment:**
>
> - Frontend: `https://your-frontend-url.vercel.app`
> - API: `https://your-api-url.onrender.com`

## Features

- View all releases with computed status (`planned`, `ongoing`, `done`)
- Create and edit releases with name, date, and optional notes
- Check / uncheck predefined release steps
- Delete releases
- Responsive layout
- Docker support for local development
- Automated tests for core logic

## Tech stack

| Layer    | Technology              |
| -------- | ----------------------- |
| Frontend | React, Vite, Tailwind   |
| Backend  | Node.js, Express        |
| Database | PostgreSQL              |
| Deploy   | Render (API + DB), Vercel (UI) |

## Database schema

### `releases`

| Column            | Type         | Notes                                      |
| ----------------- | ------------ | ------------------------------------------ |
| `id`              | SERIAL (PK)  | Auto-increment primary key                 |
| `name`            | VARCHAR(255) | Release name (required)                    |
| `date`            | DATE         | Release date (required)                    |
| `additional_info` | TEXT         | Optional notes                             |
| `completed_steps` | JSONB        | Boolean array for each predefined step     |
| `created_at`      | TIMESTAMPTZ  | Creation timestamp                         |
| `updated_at`      | TIMESTAMPTZ  | Last update timestamp                      |

**Status is computed, not stored:**

- `planned` — no steps completed
- `ongoing` — at least one step completed, but not all
- `done` — all steps completed

### Predefined steps

Steps are shared across all releases and stored in application code:

1. All relevant GitHub pull requests have been merged
2. CHANGELOG.md files have been updated
3. All tests are passing
4. Releases in Github created
5. Deployed in demo
6. Tested thoroughly in demo
7. Deployed in production

## API endpoints

Base URL (local): `http://localhost:3001/api`

| Method | Endpoint              | Description                    |
| ------ | --------------------- | ------------------------------ |
| GET    | `/health`             | Health check                   |
| GET    | `/releases/steps`     | List predefined checklist steps |
| GET    | `/releases`           | List all releases              |
| GET    | `/releases/:id`       | Get one release                |
| POST   | `/releases`           | Create a release               |
| PUT    | `/releases/:id`       | Update a release               |
| DELETE | `/releases/:id`       | Delete a release               |

### Example: create release

```json
POST /api/releases
{
  "name": "Version 1.0.1",
  "date": "2022-09-20",
  "additionalInfo": "Optional notes",
  "completedSteps": [true, false, false, false, false, false, false]
}
```

### Example: release response

```json
{
  "id": 1,
  "name": "Version 1.0.1",
  "date": "2022-09-20",
  "status": "ongoing",
  "additionalInfo": "Optional notes",
  "completedSteps": [true, false, false, false, false, false, false],
  "createdAt": "2026-06-28T10:00:00.000Z",
  "updatedAt": "2026-06-28T10:00:00.000Z"
}
```

## Run locally

### Option 1: Docker (recommended)

Requirements: Docker Desktop

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- API: http://localhost:3001/api
- PostgreSQL: localhost:5432

Seed sample data (optional):

```bash
docker compose exec api npm run seed
```

### Option 2: Manual setup

Requirements: Node.js 18+, PostgreSQL 14+

1. **Start PostgreSQL** and create a database:

```sql
CREATE DATABASE releasecheck;
```

2. **Backend**

```bash
cd backend
cp .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

3. **Frontend** (new terminal)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173

## Tests

```bash
npm test
```

Or individually:

```bash
cd backend && npm test
cd frontend && npm test
```

## Deployment

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial ReleaseCheck application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/releasecheck.git
git push -u origin main
```

### 2. Deploy API + PostgreSQL on Render

1. Go to [Render](https://render.com) and create a new **Blueprint** from your GitHub repo.
2. Render reads `render.yaml` and creates:
   - PostgreSQL database (`releasecheck-db`)
   - Web service (`releasecheck-api`)
3. After deploy, copy the API URL (e.g. `https://releasecheck-api.onrender.com`).
4. In Render dashboard, set `FRONTEND_URL` on the API service to your future Vercel URL.

Seed production data (optional):

```bash
# From Render shell or locally with production DATABASE_URL
npm run seed
```

### 3. Deploy frontend on Vercel

1. Go to [Vercel](https://vercel.com) and import the GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add environment variable:
   - `VITE_API_URL` = `https://releasecheck-api.onrender.com/api`
4. Deploy.

Update the live demo URLs in this README after deployment.

## Project structure

```
.
├── backend/
│   ├── src/
│   │   ├── index.js
│   │   ├── routes/releases.js
│   │   ├── constants.js
│   │   └── ...
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── ...
│   └── Dockerfile
├── docker-compose.yaml
├── render.yaml
└── README.md
```

## License

MIT
