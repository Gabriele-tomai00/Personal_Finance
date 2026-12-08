import { MONTH_KEYS } from "./constants.js";

const STORAGE_KEY = "finance_lang";

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MONTHS_IT = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];

const dict = {
  en: {
    "nav.brand": "My Finances",
    "nav.dashboard": "Dashboard",
    "nav.month": "Monthly expenses",
    "nav.income": "Income",
    "nav.summary": "Expense summary",
    "nav.settings": "Settings",
    "theme.toLight": "☀️ Light",
    "theme.toDark": "🌙 Dark",

    "common.year": "Year",
    "common.month": "Month",
    "common.amount": "Amount",
    "common.amountEuro": "Amount (€)",
    "common.category": "Category",
    "common.note": "Note",
    "common.description": "Description",
    "common.edit": "Edit",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.total": "Total",
    "common.name": "Name",
    "common.monthTotal": "Month total",

    "pages.dashboard.title": "Dashboard · My Finances",
    "pages.month.title": "Monthly expenses · My Finances",
    "pages.income.title": "Income · My Finances",
    "pages.summary.title": "Expense summary · My Finances",
    "pages.settings.title": "Settings · My Finances",

    "dashboard.incomeTotal": "Total income",
    "dashboard.expenseTotal": "Total expenses",
    "dashboard.savings": "Savings",
    "dashboard.chartFlow": "Income vs Expenses by month",
    "dashboard.chartCategories": "Expenses by category",
    "dashboard.monthlySummary": "Monthly summary",
    "dashboard.colIncome": "Income",
    "dashboard.colExpense": "Expenses",
    "dashboard.colSavings": "Savings",
    "dashboard.seriesIncome": "Income",
    "dashboard.seriesExpense": "Expenses",

    "month.heading": "Monthly expenses",
    "month.prev": "← Prev month",
    "month.next": "Next month →",
    "month.notePlaceholder": "Description (optional)",
    "month.addButton": "Add expense",
    "month.pasteButton": "📥 Paste",
    "month.pasteNone": "No expense copied",
    "month.pasteTooltip": "Paste: {amount} · {category}{note}",
    "month.empty": "No expenses recorded for this month.",
    "month.copyTitle": "Copy this expense",
    "month.confirmDelete": "Delete this expense?",

    "income.heading": "Income",
    "income.descriptionPlaceholder": "e.g. Salary",
    "income.dateLabel": "Date (optional)",
    "income.datePlaceholder": "e.g. Jun 15",
    "income.addButton": "Add income",
    "income.colMonth": "Month",
    "income.colAmount": "Amount",
    "income.colDescription": "Description",
    "income.colDate": "Date",
    "income.empty": "No income recorded for this year.",
    "income.confirmDelete": "Delete this income entry?",
    "income.yearTotal": "Year total",

    "summary.heading": "Expense summary",
    "summary.colCategory": "Category",
    "summary.colTotalPct": "Total %",

    "settings.heading": "Settings",
    "settings.categoriesHeading": "Expense categories",
    "settings.categoriesHint": "Categories are shared across all years. You can't delete a category already used in an expense: rename it or reassign existing expenses first.",
    "settings.saveNameButton": "Save name",
    "settings.deleteDisabledTitle": "Category in use: can't be deleted",
    "settings.newCategoryLabel": "New category",
    "settings.newCategoryPlaceholder": "e.g. Travel",
    "settings.addCategoryButton": "Add category",
    "settings.yearsHeading": "Years",
    "settings.yearsHint": "Create a new year to start recording expenses and income for a year that isn't available yet.",
    "settings.createYearButton": "Create year",
    "settings.yearCreatedAlert": "Year {year} created. You'll find it in the year selectors on other pages.",
    "settings.invalidNameAlert": "Invalid name or already in use.",
    "settings.invalidCategoryAlert": "Invalid category or already in use.",
    "settings.confirmDeleteCategory": 'Delete category "{name}"?',
    "settings.cannotDeleteAlert": "Can't delete: category is in use.",
    "settings.backupHeading": "Data backup",
    "settings.backupHint": "Export a full backup of your data as JSON, or restore from a previously exported file.",
    "settings.exportButton": "Export JSON",
    "settings.importLabel": "Import JSON",
    "settings.confirmImport": "Importing this file will overwrite all current data. Continue?",
    "settings.importSuccess": "Import completed.",
    "settings.importError": "Error during import: {message}",
    "settings.languageHeading": "Language",
    "settings.languageHint": "Choose the display language for the app.",
    "settings.languageLabel": "Language",
    "settings.apiHeading": "API access",
    "settings.apiHint": "This app talks to its own backend to read and write your data. Paste the API token you set in the server's .env file (API_TOKEN).",
    "settings.apiTokenLabel": "API token",
    "settings.saveTokenButton": "Save token",
    "settings.testConnectionButton": "Test connection",
    "settings.tokenSaved": "Token saved.",
    "settings.connectionOk": "Connection OK — the token works.",
    "settings.connectionError": "Connection failed: {message}",

    "errors.unauthorized": "API token missing or invalid. Set it in Settings.",
    "errors.conflict": "Data was changed elsewhere. Reloading the latest version.",
  },
  it: {
    "nav.brand": "Le mie finanze",
    "nav.dashboard": "Dashboard",
    "nav.month": "Spese del mese",
    "nav.income": "Entrate",
    "nav.summary": "Riepilogo uscite",
    "nav.settings": "Impostazioni",
    "theme.toLight": "☀️ Chiaro",
    "theme.toDark": "🌙 Scuro",

    "common.year": "Anno",
    "common.month": "Mese",
    "common.amount": "Importo",
    "common.amountEuro": "Importo (€)",
    "common.category": "Categoria",
    "common.note": "Nota",
    "common.description": "Descrizione",
    "common.edit": "Modifica",
    "common.save": "Salva",
    "common.cancel": "Annulla",
    "common.delete": "Elimina",
    "common.total": "Totale",
    "common.name": "Nome",
    "common.monthTotal": "Totale mese",

    "pages.dashboard.title": "Dashboard · Le mie finanze",
    "pages.month.title": "Spese del mese · Le mie finanze",
    "pages.income.title": "Entrate · Le mie finanze",
    "pages.summary.title": "Riepilogo uscite · Le mie finanze",
    "pages.settings.title": "Impostazioni · Le mie finanze",

    "dashboard.incomeTotal": "Entrate totali",
    "dashboard.expenseTotal": "Uscite totali",
    "dashboard.savings": "Risparmio",
    "dashboard.chartFlow": "Entrate vs Uscite per mese",
    "dashboard.chartCategories": "Uscite per categoria",
    "dashboard.monthlySummary": "Riepilogo mensile",
    "dashboard.colIncome": "Entrate",
    "dashboard.colExpense": "Uscite",
    "dashboard.colSavings": "Risparmio",
    "dashboard.seriesIncome": "Entrate",
    "dashboard.seriesExpense": "Uscite",

    "month.heading": "Spese del mese",
    "month.prev": "← Mese prec.",
    "month.next": "Mese succ. →",
    "month.notePlaceholder": "Descrizione (opzionale)",
    "month.addButton": "Aggiungi spesa",
    "month.pasteButton": "📥 Incolla",
    "month.pasteNone": "Nessuna spesa copiata",
    "month.pasteTooltip": "Incolla: {amount} · {category}{note}",
    "month.empty": "Nessuna spesa registrata per questo mese.",
    "month.copyTitle": "Copia questa spesa",
    "month.confirmDelete": "Eliminare questa spesa?",

    "income.heading": "Entrate",
    "income.descriptionPlaceholder": "Es. Stipendio",
    "income.dateLabel": "Data (opzionale)",
    "income.datePlaceholder": "Es. 15 giu",
    "income.addButton": "Aggiungi entrata",
    "income.colMonth": "Mese",
    "income.colAmount": "Importo",
    "income.colDescription": "Descrizione",
    "income.colDate": "Data",
    "income.empty": "Nessuna entrata registrata per questo anno.",
    "income.confirmDelete": "Eliminare questa entrata?",
    "income.yearTotal": "Totale anno",

    "summary.heading": "Riepilogo uscite",
    "summary.colCategory": "Categoria",
    "summary.colTotalPct": "Totale %",

    "settings.heading": "Impostazioni",
    "settings.categoriesHeading": "Categorie di spesa",
    "settings.categoriesHint": "Le categorie sono condivise tra tutti gli anni. Non puoi eliminare una categoria già usata in una spesa: rinomina o riassegna prima le spese esistenti.",
    "settings.saveNameButton": "Salva nome",
    "settings.deleteDisabledTitle": "Categoria in uso: non può essere eliminata",
    "settings.newCategoryLabel": "Nuova categoria",
    "settings.newCategoryPlaceholder": "Es. Viaggi",
    "settings.addCategoryButton": "Aggiungi categoria",
    "settings.yearsHeading": "Anni",
    "settings.yearsHint": "Crea un nuovo anno per iniziare a registrare spese ed entrate su un anno non ancora presente.",
    "settings.createYearButton": "Crea anno",
    "settings.yearCreatedAlert": "Anno {year} creato. Lo trovi nei selettori anno delle altre pagine.",
    "settings.invalidNameAlert": "Nome non valido o già esistente.",
    "settings.invalidCategoryAlert": "Categoria non valida o già esistente.",
    "settings.confirmDeleteCategory": 'Eliminare la categoria "{name}"?',
    "settings.cannotDeleteAlert": "Impossibile eliminare: la categoria è in uso.",
    "settings.backupHeading": "Backup dati",
    "settings.backupHint": "Esporta un backup completo dei dati in formato JSON, o ripristina da un file esportato in precedenza.",
    "settings.exportButton": "Esporta JSON",
    "settings.importLabel": "Importa JSON",
    "settings.confirmImport": "Importare questo file sovrascriverà tutti i dati attuali. Continuare?",
    "settings.importSuccess": "Importazione completata.",
    "settings.importError": "Errore durante l'importazione: {message}",
    "settings.languageHeading": "Lingua",
    "settings.languageHint": "Scegli la lingua di visualizzazione dell'app.",
    "settings.languageLabel": "Lingua",
    "settings.apiHeading": "Accesso API",
    "settings.apiHint": "Questa app comunica con il proprio backend per leggere e scrivere i dati. Incolla qui il token API impostato nel file .env del server (API_TOKEN).",
    "settings.apiTokenLabel": "Token API",
    "settings.saveTokenButton": "Salva token",
    "settings.testConnectionButton": "Testa connessione",
    "settings.tokenSaved": "Token salvato.",
    "settings.connectionOk": "Connessione OK — il token funziona.",
    "settings.connectionError": "Connessione non riuscita: {message}",

    "errors.unauthorized": "Token API assente o non valido. Impostalo in Impostazioni.",
    "errors.conflict": "I dati sono stati modificati altrove. Ricarico la versione più recente.",
  },
};

export function getLang() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "en";
  } catch {
    return "en";
  }
}

export function applyLang(lang) {
  document.documentElement.setAttribute("lang", lang);
}

export function setLang(lang) {
  applyLang(lang);
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // localStorage non disponibile: la lingua non persiste ma resta applicata
  }
  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
}

export function initLang() {
  applyLang(getLang());
}

export function t(key, params = {}) {
  const lang = getLang();
  let str = (dict[lang] && dict[lang][key]) ?? dict.en[key] ?? key;
  Object.entries(params).forEach(([k, v]) => {
    str = str.replace(new RegExp(`\\{${k}\\}`, "g"), v ?? "");
  });
  return str;
}

export function translatePage() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  const titleEl = document.querySelector("title[data-i18n]");
  if (titleEl) document.title = t(titleEl.dataset.i18n);
}

export function getMonthOptions() {
  const lang = getLang();
  const names = lang === "it" ? MONTHS_IT : MONTHS_EN;
  return MONTH_KEYS.map((key, i) => ({ key, label: names[i] }));
}

export function monthLabel(key) {
  const idx = MONTH_KEYS.indexOf(key);
  if (idx === -1) return key;
  const lang = getLang();
  return (lang === "it" ? MONTHS_IT : MONTHS_EN)[idx];
}
