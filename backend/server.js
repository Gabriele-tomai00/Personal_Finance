import express from "express";
import cors from "cors";
import { promises as fs } from "fs";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "finance.json");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const MAX_BACKUPS = 10;

const PORT = process.env.PORT || 3000;
const API_TOKEN = process.env.API_TOKEN;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

if (!API_TOKEN) {
  console.error("Missing API_TOKEN environment variable.");
  process.exit(1);
}

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    const seed = { version: 1, updatedAt: new Date().toISOString(), categories: [], years: {} };
    await fs.writeFile(DATA_FILE, JSON.stringify(seed, null, 2));
  }
}

function checkAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const expected = Buffer.from(API_TOKEN);
  const actual = Buffer.from(token);
  const valid = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  if (!valid) return res.status(401).json({ error: "Unauthorized" });
  next();
}

async function pruneBackups() {
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const files = (await fs.readdir(BACKUP_DIR)).filter((f) => f.endsWith(".json")).sort();
  const excess = files.length - MAX_BACKUPS;
  if (excess > 0) {
    await Promise.all(files.slice(0, excess).map((f) => fs.unlink(path.join(BACKUP_DIR, f))));
  }
}

const app = express();
app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/data", checkAuth, async (req, res) => {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    res.type("application/json").send(raw);
  } catch (err) {
    res.status(500).json({ error: "Could not read data file" });
  }
});

app.put("/api/data", checkAuth, async (req, res) => {
  const body = req.body;
  if (!body || !Array.isArray(body.categories) || typeof body.years !== "object") {
    return res.status(400).json({ error: "Invalid data shape" });
  }

  const currentRaw = await fs.readFile(DATA_FILE, "utf-8").catch(() => null);
  const current = currentRaw ? JSON.parse(currentRaw) : null;
  if (current && body.updatedAt && current.updatedAt && body.updatedAt !== current.updatedAt) {
    return res.status(409).json({ error: "Conflict: data was modified elsewhere", current });
  }

  if (currentRaw) {
    await fs.mkdir(BACKUP_DIR, { recursive: true });
    await fs.writeFile(path.join(BACKUP_DIR, `finance-${Date.now()}.json`), currentRaw);
    await pruneBackups();
  }

  body.updatedAt = new Date().toISOString();
  const tmpFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(body, null, 2));
  await fs.rename(tmpFile, DATA_FILE);

  res.json(body);
});

ensureDataFile().then(() => {
  app.listen(PORT, () => console.log(`Finance API listening on port ${PORT}`));
});
