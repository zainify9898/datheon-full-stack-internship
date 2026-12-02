# Datheon Task 1 — Responsive Portfolio Website

Free-practice build for the Datheon Full Stack Web Development Internship
(Application ID **DT-2026-R8U1N**).

> Status: **Task 1 built locally only.** Nothing has been pushed to GitHub,
> nothing has been submitted to Datheon, and no payment has been made.
> The 28-day clock started Dec 2, 2026 (Start clicked that day) — official
> deadline **Wed Dec 30, 2026**. This folder is Task 1 only; Tasks 2–4 are
> not built yet.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole site — HTML + Tailwind CSS (CDN) + JavaScript in one file |

## What was built

- **5 sections**, each with its own anchor: Home (`#home`), About (`#about`),
  Projects (`#projects`), Skills (`#skills`), Contact (`#contact`)
- **Dark mode toggle** — defaults to dark (his void-black style), switches to a
  clean light theme, and remembers the choice in `localStorage` (`theme` =
  `dark` / `light`). The saved theme is applied before first paint to avoid a flash.
- **Smooth scroll** — `scroll-behavior: smooth` plus `scroll-padding-top`
  so anchored sections land below the sticky header; active nav link is
  highlighted as you scroll.
- **Contact form — frontend validation only** (no backend, nothing is sent
  or stored): Name, Email and Message are all required; email must match a
  valid `name@domain.tld` format. Invalid fields show an inline error message
  under the field, focus moves to the first invalid field, and a valid submit
  shows a success message and resets the form.
- **Mobile-first responsive design** — single column on mobile, 2–3 column
  grids from `sm`/`md`/`lg` up; hamburger menu on small screens; sticky
  header.
- **Technologies**: HTML5, CSS3, JavaScript, Tailwind CSS via CDN
  (`https://cdn.tailwindcss.com`, `darkMode: 'class'`).

## Content — real profile only

- Muhammad Zain Ul Islam — BS Artificial Intelligence, 3rd semester
  (2nd year), Riphah International University, Sahiwal
- AI/ML Intern @ Zynvex Solutions (Nov 2026–Present); Artificial
  Intelligence Intern @ CodeAlpha (Nov 20–Dec 20, 2026)
- Projects: SafeTriage-AI, DocuMind, Pharmacy E-Commerce, ALFA School
  Management System, Voice Assistant
- Skills: Python, NLP & Deep Learning, Machine Learning, HTML/CSS/JavaScript,
  Git/GitHub
- Links: Portfolio <https://zainify9898.github.io>, GitHub
  <https://github.com/zainify9898>, LinkedIn
  <https://www.linkedin.com/in/muhammadzainulislam>

No jobs, degrees, testimonials or stats were invented.

## Design

- **Dark theme** (default): true black `#000000` background, `#111111`
  panels, electric blue `#0099FF` as the only saturated accent.
- **Light theme**: white background, light-grey panels, same `#0099FF` accent.

## How to preview locally

```bash
cd ~/workspace/datheon/task1-portfolio
python3 -m http.server 8000
# then open http://localhost:8000/
```

Or just open `index.html` directly in a browser (Tailwind loads from the CDN,
so an internet connection is needed for the styling).

## How to deploy to GitHub Pages (when he asks — do not do this yet)

1. Create a **new public** repository (e.g. `datheon-task1-portfolio` —
   do not reuse his main portfolio repo, so the Datheon submission stays separate).
2. Push `index.html` (and this README) to the repo's default branch.
3. In the repo: Settings → Pages → Source: Deploy from a branch → branch
   `main`, folder `/ (root)` → Save.
4. The live URL will be `https://zainify9898.github.io/datheon-task1-portfolio/`.

Datheon requires the final submission to be **one public GitHub repo
containing all four tasks**, with a live deployment and a README — so this
Task 1 site will later live in a folder of that combined repo (e.g.
`task-1-portfolio/index.html`), not as a standalone submission. The
submission link can only be edited for 24 hours after submitting, then it
locks permanently, so do not submit until all four tasks are in the repo.

## Checks done

- Static code checks (see verification notes): all 5 section IDs present,
  nav anchors match, Tailwind CDN + `darkMode: 'class'` present,
  `localStorage` theme logic present, form validation functions present,
  no backend/fetch/submit-to-server code in the form handler.
- **Not verified in a live browser** (subagent has no live browser):
  visual rendering, actual toggle click, and form submit flow in a real
  browser. Those need a quick browser check before deploying.
