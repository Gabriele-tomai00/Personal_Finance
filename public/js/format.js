import { getLang } from "./i18n.js";

const LOCALES = { en: "en-US", it: "it-IT" };

function locale() {
  return LOCALES[getLang()] || "en-US";
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat(locale(), { style: "currency", currency: "EUR" }).format(amount || 0);
}

export function formatPercent(ratio) {
  return new Intl.NumberFormat(locale(), {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(ratio || 0);
}

export function parseAmount(value) {
  const n = parseFloat(String(value).replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}
