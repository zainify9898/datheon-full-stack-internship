# Datheon Task 2 — Interactive JavaScript Application (To-Do List)

Free-practice build for the Datheon Full Stack Web Development Internship
(Application ID **DT-2026-R8U1N**).

> Status: **Task 2 built locally only.** Nothing has been pushed to GitHub,
> nothing has been submitted to Datheon, and no payment has been made.
> The 28-day clock started Dec 2, 2026 — official deadline **Wed Dec 30, 2026**.
> This folder is Task 2 only; Task 1 is in `~/workspace/datheon/task1-portfolio/`,
> Tasks 3–4 are not built yet.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app — HTML + Tailwind CSS (CDN) + JavaScript in one file |

## What was built

- **CRUD:** add a task (text + due date + priority), edit its text inline,
  delete it, and mark it complete / uncomplete with a checkbox.
- **localStorage persistence:** every change is saved under the key
  `datheon-todo-tasks-v1`, so tasks survive a page reload. Theme choice is
  saved separately under `datheon-todo-theme`.
- **Filtering:** by status (All / Active / Completed) and by priority
  (All / High / Medium / Low).
- **Search:** live text search across task titles.
- **Sort:** My order (manual), due date (earliest first, no-date tasks last),
  priority (High first), newest first.
- **Drag-and-drop reordering:** drag a task by its ⋮⋮ handle to reorder it
  (HTML5 Drag & Drop API). Reordering works in "My order" mode and is
  paused while another sort is active — the app says so on screen.
- **Priority levels:** High / Medium / Low, shown as a coloured badge.
- **Due dates:** optional date per task, shown in a readable format.
- **Counts:** total / active / completed, plus a "Clear completed" button.

## Design

- **Dark theme (default):** true black `#000000` background, `#111111`
  panels, electric blue `#0099FF` accent — matching Task 1.
- **Light theme:** toggle in the header switches to white / light-grey with
  the same blue accent; the choice is remembered.
- **Mobile-first responsive:** single column on mobile, wider layout on
  larger screens; Tailwind CSS via CDN (`https://cdn.tailwindcss.com`,
  `darkMode: 'class'`).

## Starting data

The list starts empty for a new user, except for 3 clearly-labelled
example tasks the user can delete:

1. "Example: Finish CodeAlpha submission" — High, due Dec 20, 2026
2. "Example: Review Datheon Task 1 portfolio" — Medium, no due date
3. "Example: Prepare Presentation 02" — Medium, due Dec 18, 2026

Those dates are his real deadlines (CodeAlpha submission before Dec 20,
Presentation 02 due Dec 18). No other data was invented.

## How to preview locally

```bash
cd ~/workspace/datheon/task2-todo-app
python3 -m http.server 8000
# then open http://localhost:8000/
```

Or just open `index.html` directly in a browser (Tailwind loads from the CDN,
so an internet connection is needed for the styling; localStorage works
from a local file too, per-browser).

## How to deploy to GitHub Pages (when he asks — do not do this yet)

Datheon requires the final submission to be **one public GitHub repo
containing all four tasks**, with a live deployment and a README — so this
app will later live in a folder of that combined repo (e.g.
`task-2-todo-app/index.html`), not as a standalone submission. The
submission link can only be edited for 24 hours after submitting, then it
locks permanently, so do not submit until all four tasks are in the repo.

## Checks done

- Static code checks: add/edit/delete/complete handlers, `localStorage`
  get/set, status + priority filters, search input, sort modes, drag-and-drop
  handlers (`dragstart` / `dragover` / `drop`), due-date + priority fields,
  no `fetch()` / XHR / backend calls.
- Served locally with `python3 -m http.server`: HTTP 200.
- **Not verified in a live browser:** visual rendering, an actual drag,
  and a real reload-persistence check in a real browser. Those need a
  quick browser check before deploying.
