import { getTheme, toggleTheme, initTheme } from "./theme.js";
import { t, initLang } from "./i18n.js";

const PAGES = [
  { href: "index.html", key: "nav.dashboard" },
  { href: "month.html", key: "nav.month" },
  { href: "income.html", key: "nav.income" },
  { href: "summary.html", key: "nav.summary" },
  { href: "settings.html", key: "nav.settings" },
];

let langListenerAdded = false;

export function renderNav(activeHref) {
  initTheme();
  initLang();
  const header = document.getElementById("app-header");
  if (!header) return;
  header.innerHTML = `
    <div class="nav-brand">${t("nav.brand")}</div>
    <nav class="nav-links">
      ${PAGES.map(
        (p) =>
          `<a href="${p.href}" class="${p.href === activeHref ? "active" : ""}">${t(p.key)}</a>`
      ).join("")}
    </nav>
    <button type="button" id="theme-toggle" class="theme-toggle" aria-label="Toggle theme"></button>
  `;

  const toggleBtn = document.getElementById("theme-toggle");
  updateToggleLabel(toggleBtn);
  toggleBtn.addEventListener("click", () => {
    toggleTheme();
    updateToggleLabel(toggleBtn);
  });

  if (!langListenerAdded) {
    langListenerAdded = true;
    document.addEventListener("langchange", () => renderNav(activeHref));
  }
}

function updateToggleLabel(btn) {
  btn.textContent = getTheme() === "light" ? t("theme.toDark") : t("theme.toLight");
}

export function getQueryParam(name, fallback) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name) || fallback;
}

export function setQueryParams(updates) {
  const params = new URLSearchParams(window.location.search);
  Object.entries(updates).forEach(([k, v]) => params.set(k, v));
  window.location.search = params.toString();
}

export function currentYear() {
  return String(new Date().getFullYear());
}

export function populateYearSelect(selectEl, years, selectedYear) {
  const allYears = Array.from(new Set([...years, selectedYear])).sort();
  selectEl.innerHTML = allYears.map((y) => `<option value="${y}">${y}</option>`).join("");
  selectEl.value = selectedYear;
}
