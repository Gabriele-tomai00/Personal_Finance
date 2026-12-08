# Personal Finance

A small personal finance web app that replaces an Excel spreadsheet: track monthly expenses by category, income, a yearly summary table, and a dashboard with charts. Dark/light theme, English/Italian UI.

Built with plain HTML/CSS/JS (no framework, no build step) and a tiny Node/Express backend. Everything — frontend and API — runs from a single Docker container, so the container holds both the code and the data.

## Project structure

- `public/` — static frontend (`index.html`, `month.html`, `income.html`, `summary.html`, `settings.html`, `css/`, `js/`)
- `server/` — Express app: serves `public/` and exposes the `/api/data` endpoint
- `data/` — your data lives here as `finance.json` (never committed — see `.gitignore`)
- `scripts/migrate_xlsx.py` — one-off script to import data from an existing Excel file
- `scripts/encrypt-backup.sh` / `scripts/restore-backup.sh` — optional encrypted off-site backup to GitHub (see below)

## Deploy (Docker, e.g. on a Synology NAS)

1. Clone this repo onto the server.
2. Configure it:
   ```
   cp .env.example .env
   ```
   Edit `.env` and set `API_TOKEN` to a long random secret — the app will ask for this once, in Settings, to be allowed to read/write your data.
3. Start it:
   ```
   docker compose up -d --build
   ```
4. Point your reverse proxy (with HTTPS) at port `3000` of the container, and open the app at that address.
5. Open the app → **Settings** → paste the `API_TOKEN` you set in `.env` → Save token.

The container is set to `restart: always`, so it comes back up on its own whenever the host reboots — no extra setup needed.

Your data lives in `data/finance.json` on the host (bind-mounted into the container), so it survives rebuilds. If you have existing data in `spese_personali_2026.xlsx`, convert it first:
```
python3 scripts/migrate_xlsx.py spese_personali_2026.xlsx 2026 data/finance.json
```

## Updating after a code change

Edit the code (locally or directly on the server), push/pull it to the server via git, then rebuild:
```
git pull
docker compose up -d --build
```
The running container picks up the new code; `data/` is untouched since it's a bind mount, not part of the image.

## Data

All your data (categories, expenses, income) lives in a single `data/finance.json` file on the server. It is **never committed to git** (see `.gitignore`), and neither is the original Excel file.

### Optional: encrypted backup to GitHub

If you also want an off-site copy of your data, `data/finance.json` can be encrypted and committed to this repo as `data/finance.json.enc`. The encryption key (`data/finance.key`) is generated locally on first use, never committed, and meant to be copied into your password manager — without it the backup can't be decrypted.

This is a manual, on-demand snapshot, not continuous sync — you decide when to back up, and it never needs GitHub push credentials stored on the server:
```
./scripts/encrypt-backup.sh
git add data/finance.json.enc
git commit -m "Update encrypted data backup"
git push
```

To restore (e.g. on a fresh server, after cloning the repo and restoring `data/finance.key` from your password manager):
```
./scripts/restore-backup.sh
```
