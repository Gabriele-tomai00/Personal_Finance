// Fase 1: nessun backend reale, i dati sono simulati in localStorage a partire
// da mock-data.js (generato dall'Excel). In Fase 2 queste funzioni verranno
// sostituite da vere chiamate fetch verso /api/data, mantenendo la stessa firma.
import { MOCK_DATA } from "./mock-data.js";

const LOCAL_KEY = "finance_mock_db_v1";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadMockDb() {
  const raw = localStorage.getItem(LOCAL_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // dato corrotto in localStorage, si riparte dal seed
    }
  }
  const seeded = JSON.parse(JSON.stringify(MOCK_DATA));
  localStorage.setItem(LOCAL_KEY, JSON.stringify(seeded));
  return seeded;
}

export async function getData() {
  await delay(60);
  return loadMockDb();
}

export async function saveData(data) {
  await delay(60);
  data.updatedAt = new Date().toISOString();
  localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  return data;
}

export function resetMockData() {
  localStorage.removeItem(LOCAL_KEY);
}
