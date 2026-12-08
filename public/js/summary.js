import { renderNav, setQueryParams, getQueryParam, populateYearSelect, currentYear } from "./nav.js";
import { formatCurrency, formatPercent } from "./format.js";
import { MONTH_KEYS } from "./constants.js";
import { t, getMonthOptions, translatePage } from "./i18n.js";
import * as State from "./state.js";

renderNav("summary.html");
translatePage();

const yearSelect = document.getElementById("year-select");
const headerRow = document.getElementById("summary-header");
const body = document.getElementById("summary-body");
const footer = document.getElementById("summary-footer");

let currentYearValue;

async function init() {
  await State.load();
  const years = State.getYearKeys();
  currentYearValue = getQueryParam("year", years.includes(currentYear()) ? currentYear() : years[years.length - 1] || currentYear());

  populateYearSelect(yearSelect, years, currentYearValue);
  render(currentYearValue);

  yearSelect.addEventListener("change", () => setQueryParams({ year: yearSelect.value }));
  document.addEventListener("langchange", () => {
    translatePage();
    render(currentYearValue);
  });
}

function render(year) {
  headerRow.innerHTML =
    `<th>${t("summary.colCategory")}</th>` +
    getMonthOptions().map((m) => `<th class="num">${m.label.slice(0, 3)}</th>`).join("") +
    `<th class="num">${t("common.total")}</th><th class="num">${t("summary.colTotalPct")}</th>`;

  const { totals, grandTotal } = State.categoryMonthTotals(year);
  const categories = State.getCategories();

  body.innerHTML = categories
    .map((cat) => {
      const agg = totals[cat] || {};
      const months = MONTH_KEYS.map((m) => `<td class="num">${formatCurrency(agg[m] || 0)}</td>`).join("");
      return `<tr><td>${escapeHtml(cat)}</td>${months}<td class="num">${formatCurrency(agg.total || 0)}</td><td class="num">${formatPercent(agg.pct || 0)}</td></tr>`;
    })
    .join("");

  const monthTotals = MONTH_KEYS.map((m) => categories.reduce((s, cat) => s + ((totals[cat] || {})[m] || 0), 0));
  footer.innerHTML = `
    <tr class="total-row">
      <td>${t("common.monthTotal")}</td>
      ${monthTotals.map((v) => `<td class="num">${formatCurrency(v)}</td>`).join("")}
      <td class="num">${formatCurrency(grandTotal)}</td>
      <td class="num">${formatPercent(1)}</td>
    </tr>`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

init();
