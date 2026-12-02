# Datheon Full Stack Web Development Internship

All 4 mandatory tasks for the Datheon Full Stack Web Development Internship
(1 month, 100% virtual / self-paced, Batch 01). Built by Muhammad Zain Ul Islam.

## Tasks

| # | Task | Folder | Stack |
|---|------|--------|-------|
| 1 | Responsive Portfolio Website — 5 sections, dark-mode toggle, smooth scroll, contact-form validation | `task1-portfolio/` | HTML5, CSS3, JavaScript, Tailwind CSS |
| 2 | Interactive To-Do List App — CRUD, localStorage, filters, search, sort, drag-and-drop, priorities, due dates | `task2-todo-app/` | HTML5, CSS3, JavaScript |
| 3 | Live Weather App — city search, geolocation, current weather, 5-day forecast, favourite cities, °C/°F toggle | `task3-weather-app/` | HTML5, CSS3, JavaScript, OpenWeatherMap API |
| 4 | Full-Stack Task Management System (capstone) — auth, CRUD + REST API, filters, search | `task4-task-manager/` | Node.js, Express, MongoDB (Atlas), React (Vite), JWT |

## Live deployments

- Task 1 — Portfolio: _(GitHub Pages link to be added)_
- Task 2 — To-Do App: _(link to be added)_
- Task 3 — Weather App: _(link to be added)_
- Task 4 — Task Manager: backend on Render, frontend on Vercel _(links to be added)_

## Task 4 — running locally

```bash
cd task4-task-manager/backend
cp .env.example .env   # add your MongoDB Atlas MONGODB_URI + JWT_SECRET
npm install
node server.js         # API on http://localhost:5000

cd ../frontend
npm install
npm run dev            # app on http://localhost:5173
```

## Task 3 — weather API key

The weather app needs a free OpenWeatherMap API key. Enter it in the app's
key form (saved in the browser's localStorage) or it renders with a key-entry
prompt and no live data.

## Author

Muhammad Zain Ul Islam — BS Artificial Intelligence, Riphah International
University Sahiwal. [Portfolio](https://zainify9898.github.io) ·
[LinkedIn](https://www.linkedin.com/in/muhammadzainulislam) ·
[GitHub](https://github.com/zainify9898)
