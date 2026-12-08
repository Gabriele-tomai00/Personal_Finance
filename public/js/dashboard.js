import { renderNav, populateYearSelect, currentYear } from "./nav.js";
import { formatCurrency } from "./format.js";
import { t, monthLabel, translatePage } from "./i18n.js";
import { cssVar } from "./theme.js";
import * as State from "./state.js";

renderNav("index.html");
translatePage();

const yearSelect = document.getElementById("year-select");

let flowChart = null;
let categoriesChart = null;

function chartColors() {
  return {
    text: cssVar("--text-secondary"),
    grid: cssVar("--gridline"),
    axis: cssVar("--axis"),
    surfaceAlt: cssVar("--surface-alt"),
    entrate: cssVar("--series-entrate"),
    uscite: cssVar("--series-uscite"),
  };
}

async function init() {
  await State.load();
  const years = State.getYearKeys();
  const selected = years.includes(currentYear()) ? currentYear() : years[years.length - 1] || currentYear();
  populateYearSelect(yearSelect, years, selected);
  render(yearSelect.value);

  yearSelect.addEventListener("change", () => render(yearSelect.value));
  document.addEventListener("themechange", () => render(yearSelect.value));
  document.addEventListener("langchange", () => {
    translatePage();
    render(yearSelect.value);
  });
}

function render(year) {
  const summary = State.monthlySummary(year);
  const entrateTotal = State.yearIncomeTotal(year);
  const usciteTotal = State.yearExpenseTotal(year);
  const risparmio = entrateTotal - usciteTotal;

  document.getElementById("stat-entrate").textContent = formatCurrency(entrateTotal);
  document.getElementById("stat-uscite").textContent = formatCurrency(usciteTotal);
  const risparmioEl = document.getElementById("stat-risparmio");
  risparmioEl.textContent = formatCurrency(risparmio);
  risparmioEl.className = "stat-value " + (risparmio >= 0 ? "positive" : "negative");

  renderSummaryTable(summary, entrateTotal, usciteTotal, risparmio);
  renderFlowChart(summary);
  renderCategoriesChart(year);
}

function renderSummaryTable(summary, entrateTotal, usciteTotal, risparmio) {
  const body = document.getElementById("summary-body");
  body.innerHTML = summary
    .map(
      (row) => `
      <tr>
        <td>${monthLabel(row.month)}</td>
        <td class="num">${formatCurrency(row.entrate)}</td>
        <td class="num">${formatCurrency(row.uscite)}</td>
        <td class="num">${row.entrate > 0 ? formatCurrency(row.risparmio) : "—"}</td>
      </tr>`
    )
    .join("");

  document.getElementById("total-entrate").textContent = formatCurrency(entrateTotal);
  document.getElementById("total-uscite").textContent = formatCurrency(usciteTotal);
  document.getElementById("total-risparmio").textContent = formatCurrency(risparmio);
}

function renderFlowChart(summary) {
  const colors = chartColors();
  Chart.defaults.color = colors.text;
  Chart.defaults.font.family = "system-ui, -apple-system, 'Segoe UI', sans-serif";

  const ctx = document.getElementById("chart-flow");
  const labels = summary.map((r) => monthLabel(r.month).slice(0, 3));
  const dataEntrate = summary.map((r) => r.entrate);
  const dataUscite = summary.map((r) => r.uscite);

  if (flowChart) flowChart.destroy();
  flowChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: t("dashboard.seriesIncome"), data: dataEntrate, backgroundColor: colors.entrate, borderRadius: 4 },
        { label: t("dashboard.seriesExpense"), data: dataUscite, backgroundColor: colors.uscite, borderRadius: 4 },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom", labels: { boxWidth: 12 } },
        tooltip: {
          backgroundColor: colors.surfaceAlt,
          titleColor: colors.text,
          bodyColor: colors.text,
          borderColor: colors.grid,
          borderWidth: 1,
          callbacks: {
            label: (item) => `${item.dataset.label}: ${formatCurrency(item.raw)}`,
          },
        },
      },
      scales: {
        x: { grid: { display: false }, border: { color: colors.axis } },
        y: {
          grid: { color: colors.grid },
          border: { display: false },
          ticks: { callback: (v) => formatCurrency(v) },
        },
      },
    },
  });
}

function renderCategoriesChart(year) {
  const colors = chartColors();
  const ctx = document.getElementById("chart-categories");
  const { totals } = State.categoryMonthTotals(year);
  const entries = Object.entries(totals)
    .map(([name, agg]) => ({ name, total: agg.total }))
    .filter((e) => e.total > 0)
    .sort((a, b) => b.total - a.total);

  if (categoriesChart) categoriesChart.destroy();
  categoriesChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: entries.map((e) => e.name),
      datasets: [{ data: entries.map((e) => e.total), backgroundColor: colors.entrate, borderRadius: 4 }],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: colors.surfaceAlt,
          titleColor: colors.text,
          bodyColor: colors.text,
          borderColor: colors.grid,
          borderWidth: 1,
          callbacks: { label: (item) => formatCurrency(item.raw) },
        },
      },
      scales: {
        x: {
          grid: { color: colors.grid },
          border: { display: false },
          ticks: { callback: (v) => formatCurrency(v) },
        },
        y: { grid: { display: false }, border: { color: colors.axis } },
      },
    },
  });
}

init();
