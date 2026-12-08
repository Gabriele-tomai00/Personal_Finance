# Personal Finance

A small personal finance web app that replaces an Excel spreadsheet: track monthly expenses by category, income, a yearly summary table, and a dashboard with charts. Dark/light theme, English/Italian UI.

Built with plain HTML/CSS/JS (no framework, no build step) for the frontend, and a tiny Node/Express API for the backend. The frontend runs as a static site (e.g. GitHub Pages); the backend is a small Docker container (e.g. on a home NAS) that stores all data as a single JSON file.

## Project structure

- `/` — static frontend (`index.html`, `month.html`, `income.html`, `summary.html`, `settings.html`, `css/`, `js/`)
- `backend/` — Express API + Docker setup
- `scripts/migrate_xlsx.py` — one-off script to import data from an existing Excel file into the app's JSON format

## Deploy the frontend (GitHub Pages)

1. Push this repo to GitHub.
2. In the repo settings → **Pages** → Source: *Deploy from branch* → Branch: `main`, folder: `/ (root)`.
3. Your app will be live at `https://<username>.github.io/<repo>/`.

By default the frontend works standalone, with sample data stored in the browser (`localStorage`). Wiring it up to the real backend API below is a separate step.

## Deploy the backend (Docker, e.g. on a Synology NAS)

1. Get `backend/` onto your server, e.g. by cloning this repo there.
2. Configure it:
   ```
   cd backend
   cp .env.example .env
   ```
   Edit `.env`:
   - `API_TOKEN` — a long random secret the frontend will use to authenticate.
   - `ALLOWED_ORIGIN` — your GitHub Pages URL (e.g. `https://username.github.io`).
3. Start it:
   ```
   docker compose up -d --build
   ```
4. Point your reverse proxy (with HTTPS) at port `3000` of the container.

The container is set to `restart: always`, so it comes back up on its own whenever the host reboots — no extra setup needed.

## Updating the backend after a code change

```
git pull
docker compose up -d --build
```

## Data

All data (categories, expenses, income) lives in a single `backend/data/finance.json` file on the server. It is **never committed to git** — see `.gitignore`. The same goes for the original Excel file.

`js/mock-data.js` is committed and only holds small placeholder sample data for the static demo — never regenerate it from `scripts/migrate_xlsx.py` with real data, or point that script at `backend/data/finance.json` instead.
