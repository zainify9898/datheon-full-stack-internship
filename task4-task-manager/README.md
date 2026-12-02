# Datheon Task 4 — Full-Stack Task Management System (Capstone)

Datheon Full Stack Web Development Internship — Application ID **DT-2026-R8U1N**.
Deadline: **Wed Dec 30, 2026**. Status: built and tested locally — **not deployed, not pushed, not submitted**.

## What it is

A complete task manager with accounts: register / log in, then create, edit,
delete, complete and search your own tasks — with status (To Do / In Progress /
Done), priority (High / Medium / Low) and due dates. The UI reuses the
Task 2 to-do app design (void-black dark theme, electric-blue `#0099FF` accent),
but tasks now live in MongoDB under your account instead of localStorage.

## Tech stack

| Part | Stack |
|---|---|
| Backend (`backend/`) | Node.js + Express + Mongoose (MongoDB) + JWT auth |
| Frontend (`frontend/`) | React 18 + Vite |
| Database | MongoDB Atlas (free tier) in production; in-memory stand-in for local tests only |

## API endpoints (all `/api/tasks` routes need a JWT)

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | New user (name, email, password) → user + JWT |
| POST | `/api/auth/login` | Log in → user + JWT |
| GET | `/api/tasks` | Own tasks — filters `?status=` `?priority=` `?search=` |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/toggle` | Done ↔ To Do |
| GET | `/api/health` | Health check (`{ status, db, time }`) |

## Project layout

```
task4-task-manager/
  backend/
    server.js            Express app + MongoDB connection
    models/User.js       User model (name, unique email, passwordHash)
    models/Task.js       Task model (userId, title, description, status, priority, dueDate)
    routes/auth.js       POST /api/auth/register + /login
    routes/tasks.js      Task CRUD + toggle, all protected by JWT
    middleware/auth.js   JWT verification (Bearer token)
    .env.example         Env vars template (copy to .env)
    .gitignore           Excludes node_modules/ and .env
  frontend/
    vite.config.js       Vite + React; dev proxy /api -> localhost:5000
    index.html           Entry page (Tailwind CDN, dark default)
    src/main.jsx         React entry point
    src/App.jsx          Login vs Dashboard switch
    src/api.js           Fetch wrapper (token in localStorage)
    src/pages/Login.jsx      Register / log in forms
    src/pages/Dashboard.jsx  Task board (add / edit / delete / toggle / filter / search / sort)
  README.md
```

## Setup — backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and paste your free MongoDB Atlas connection string:
#   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskmanager?retryWrites=true&w=majority
#   JWT_SECRET=<a long random string>
npm start          # listens on http://localhost:5000
```

## Setup — frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173 (API calls proxied to localhost:5000)
npm run build      # production build into frontend/dist/
```

For production, set `VITE_API_URL` to the live backend URL before building
(e.g. `VITE_API_URL=https://<your-render-service>.onrender.com npm run build`).

## Deploy targets (not done yet)

- **Backend → Render** (free tier): root `backend/`, build `npm install`, start
  `npm start`, env vars `MONGODB_URI` + `JWT_SECRET` (+ `PORT` is set by Render).
- **Frontend → Vercel**: root `frontend/`, build `npm run build`, output `dist`,
  env var `VITE_API_URL` = the live Render URL.
- After deploying, put both live URLs here and in the final submission README.

## Verification done (Dec 2, 2026)

- `node --check` — all 6 backend files pass.
- `npm run build` (frontend) — clean: `dist/index.html` + `dist/assets/index-*.js`
  (162.6 kB), served over HTTP 200 via `vite preview`.
- API test script (`/tmp/task4-api-test.sh`, 26 checks, **26 passed, 0 failed**)
  against the backend with a temporary in-memory MongoDB:
  health, register (201 + JWT), duplicate register (400), login (200),
  wrong password (401), no token (401), bad token (401), create 3 tasks,
  missing title (400), list (3), `?status=`, `?priority=`, `?search=` filters,
  PUT update, PATCH toggle done → todo, DELETE, delete-again (404), and
  ownership isolation — a second user sees 0 tasks and gets 404 on the
  first user's tasks.

## What still needs the Atlas connection string

- A **free MongoDB Atlas connection string** (`MONGODB_URI`) is the one
  remaining input. Everything was tested against `mongodb-memory-server`
  (an in-memory MongoDB that exists only while the test server runs — data
  is lost on stop, clearly labelled in `server.js` and `.env.example`).
- With a real Atlas string, the same code connects to Atlas with no changes
  (set `USE_MEMORY_DB=false`, or just leave it unset) — but the live
  round-trip against Atlas itself has **not** been verified yet.
- Live-browser check of the React UI (register → add / toggle / delete a task
  in the browser) is also still to be done, and deployment (Render + Vercel)
  has not started.

## Notes

- `.env` is git-ignored and is **not** included in any submission; only
  `.env.example` (placeholders) is.
- Passwords are hashed with bcrypt; JWTs expire after 7 days.
- Nothing here has been pushed to GitHub or submitted to Datheon.
