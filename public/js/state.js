import { getData, saveData } from "./api.js";
import { MONTH_KEYS, DEFAULT_CATEGORIES } from "./constants.js";
import { t } from "./i18n.js";

let data = null;

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function emptyYear() {
  const expenses = {};
  MONTH_KEYS.forEach((m) => (expenses[m] = []));
  return { expenses, income: [] };
}

function ensureYear(year) {
  if (!data.years[year]) data.years[year] = emptyYear();
  return data.years[year];
}

function handleApiError(err) {
  if (err.message === "UNAUTHORIZED") {
    alert(t("errors.unauthorized"));
    if (!location.pathname.endsWith("settings.html")) location.href = "settings.html";
  } else if (err.message === "CONFLICT") {
    alert(t("errors.conflict"));
    location.reload();
  } else {
    throw err;
  }
}

async function persist() {
  try {
    data = await saveData(data);
  } catch (err) {
    handleApiError(err);
  }
}

export async function load() {
  try {
    data = await getData();
  } catch (err) {
    handleApiError(err);
    data = { version: 1, updatedAt: new Date().toISOString(), categories: [], years: {} };
  }
  if (!data.categories) data.categories = [...DEFAULT_CATEGORIES];
  if (!data.years) data.years = {};
  return data;
}

export function getCategories() {
  return data.categories;
}

export function getRawData() {
  return data;
}

export async function replaceAll(newData) {
  if (!newData || typeof newData !== "object" || !Array.isArray(newData.categories) || typeof newData.years !== "object") {
    throw new Error("Formato dati non valido.");
  }
  data = newData;
  await persist();
}

export function getYearKeys() {
  return Object.keys(data.years).sort();
}

export async function createYear(year) {
  ensureYear(String(year));
  await persist();
}

export function getExpenses(year, month) {
  const y = data.years[year];
  return y ? y.expenses[month] || [] : [];
}

export async function addExpense(year, month, expense) {
  const y = ensureYear(year);
  y.expenses[month].push({ id: genId("e"), ...expense });
  await persist();
}

export async function updateExpense(year, month, id, patch) {
  const y = ensureYear(year);
  const item = y.expenses[month].find((e) => e.id === id);
  if (item) Object.assign(item, patch);
  await persist();
}

export async function deleteExpense(year, month, id) {
  const y = ensureYear(year);
  y.expenses[month] = y.expenses[month].filter((e) => e.id !== id);
  await persist();
}

export function getIncome(year) {
  const y = data.years[year];
  return y ? y.income : [];
}

export async function addIncome(year, income) {
  const y = ensureYear(year);
  y.income.push({ id: genId("i"), ...income });
  await persist();
}

export async function updateIncome(year, id, patch) {
  const y = ensureYear(year);
  const item = y.income.find((i) => i.id === id);
  if (item) Object.assign(item, patch);
  await persist();
}

export async function deleteIncome(year, id) {
  const y = ensureYear(year);
  y.income = y.income.filter((i) => i.id !== id);
  await persist();
}

export async function addCategory(name) {
  name = name.trim();
  if (!name || data.categories.includes(name)) return false;
  data.categories.push(name);
  await persist();
  return true;
}

export async function renameCategory(oldName, newName) {
  newName = newName.trim();
  if (!newName || oldName === newName || data.categories.includes(newName)) return false;
  const idx = data.categories.indexOf(oldName);
  if (idx === -1) return false;
  data.categories[idx] = newName;
  Object.values(data.years).forEach((y) => {
    MONTH_KEYS.forEach((m) => {
      y.expenses[m].forEach((e) => {
        if (e.category === oldName) e.category = newName;
      });
    });
  });
  await persist();
  return true;
}

export function categoryInUse(name) {
  return Object.values(data.years).some((y) =>
    MONTH_KEYS.some((m) => y.expenses[m].some((e) => e.category === name))
  );
}

export async function deleteCategory(name) {
  if (categoryInUse(name)) return false;
  data.categories = data.categories.filter((c) => c !== name);
  await persist();
  return true;
}

// --- Calcoli derivati ---

export function monthTotal(year, month) {
  return getExpenses(year, month).reduce((s, e) => s + e.amount, 0);
}

export function yearExpenseTotal(year) {
  return MONTH_KEYS.reduce((s, m) => s + monthTotal(year, m), 0);
}

export function yearIncomeTotal(year) {
  return getIncome(year).reduce((s, i) => s + i.amount, 0);
}

export function categoryMonthTotals(year) {
  const totals = {};
  getCategories().forEach((c) => {
    totals[c] = { total: 0 };
    MONTH_KEYS.forEach((m) => (totals[c][m] = 0));
  });
  MONTH_KEYS.forEach((m) => {
    getExpenses(year, m).forEach((e) => {
      if (!totals[e.category]) {
        totals[e.category] = { total: 0 };
        MONTH_KEYS.forEach((k) => (totals[e.category][k] = 0));
      }
      totals[e.category][m] += e.amount;
      totals[e.category].total += e.amount;
    });
  });
  const grandTotal = Object.values(totals).reduce((s, t) => s + t.total, 0);
  Object.values(totals).forEach((t) => (t.pct = grandTotal > 0 ? t.total / grandTotal : 0));
  return { totals, grandTotal };
}

export function monthlySummary(year) {
  return MONTH_KEYS.map((m) => {
    const uscite = monthTotal(year, m);
    const entrate = getIncome(year)
      .filter((i) => i.month === m)
      .reduce((s, i) => s + i.amount, 0);
    return { month: m, entrate, uscite, risparmio: entrate - uscite };
  });
}
