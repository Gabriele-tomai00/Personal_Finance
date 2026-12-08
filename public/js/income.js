import { renderNav, getQueryParam, setQueryParams, populateYearSelect, currentYear } from "./nav.js";
import { formatCurrency, parseAmount } from "./format.js";
import { MONTH_KEYS } from "./constants.js";
import { t, monthLabel, getMonthOptions, translatePage } from "./i18n.js";
import * as State from "./state.js";

renderNav("income.html");
translatePage();

const yearSelect = document.getElementById("year-select");
const monthSelect = document.getElementById("month-select");
const form = document.getElementById("income-form");
const amountInput = document.getElementById("amount-input");
const descriptionInput = document.getElementById("description-input");
const dateInput = document.getElementById("date-input");
const tbody = document.getElementById("income-body");
const totalEl = document.getElementById("year-total");

let year;

async function init() {
  await State.load();
  const years = State.getYearKeys();
  year = getQueryParam("year", years.includes(currentYear()) ? currentYear() : years[years.length - 1] || currentYear());

  populateYearSelect(yearSelect, years, year);
  populateMonthSelect();

  render();

  yearSelect.addEventListener("change", () => setQueryParams({ year: yearSelect.value }));
  form.addEventListener("submit", onSubmit);
  document.addEventListener("langchange", () => {
    translatePage();
    populateMonthSelect();
    render();
  });
}

function populateMonthSelect() {
  const current = monthSelect.value;
  monthSelect.innerHTML = getMonthOptions().map((m) => `<option value="${m.key}">${m.label}</option>`).join("");
  if (current) monthSelect.value = current;
}

async function onSubmit(e) {
  e.preventDefault();
  const amount = parseAmount(amountInput.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    amountInput.focus();
    return;
  }
  await State.addIncome(year, {
    month: monthSelect.value,
    amount,
    description: descriptionInput.value.trim(),
    date: dateInput.value.trim(),
  });
  amountInput.value = "";
  descriptionInput.value = "";
  dateInput.value = "";
  amountInput.focus();
  render();
}

function render() {
  const income = [...State.getIncome(year)].sort(
    (a, b) => MONTH_KEYS.indexOf(a.month) - MONTH_KEYS.indexOf(b.month)
  );
  if (income.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">${t("income.empty")}</td></tr>`;
  } else {
    tbody.innerHTML = income.map(rowHtml).join("");
    attachRowHandlers();
  }
  totalEl.textContent = formatCurrency(State.yearIncomeTotal(year));
}

function rowHtml(i) {
  return `
    <tr data-id="${i.id}">
      <td>${monthLabel(i.month)}</td>
      <td class="num">${formatCurrency(i.amount)}</td>
      <td>${escapeHtml(i.description || "")}</td>
      <td>${escapeHtml(i.date || "")}</td>
      <td class="actions">
        <button class="btn-icon edit-btn" type="button">${t("common.edit")}</button>
        <button class="btn-icon btn-danger delete-btn" type="button">${t("common.delete")}</button>
      </td>
    </tr>`;
}

function attachRowHandlers() {
  tbody.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tr = btn.closest("tr");
      const item = State.getIncome(year).find((x) => x.id === tr.dataset.id);
      editRow(tr, item);
    });
  });
  tbody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const tr = btn.closest("tr");
      if (confirm(t("income.confirmDelete"))) {
        await State.deleteIncome(year, tr.dataset.id);
        render();
      }
    });
  });
}

function editRow(tr, item) {
  const monthOptions = getMonthOptions()
    .map((m) => `<option value="${m.key}" ${m.key === item.month ? "selected" : ""}>${m.label}</option>`)
    .join("");
  tr.innerHTML = `
    <td><select class="edit-month">${monthOptions}</select></td>
    <td><input type="number" step="0.01" min="0.01" value="${item.amount}" class="edit-amount" /></td>
    <td><input type="text" value="${escapeAttr(item.description || "")}" class="edit-description field-note" /></td>
    <td><input type="text" value="${escapeAttr(item.date || "")}" class="edit-date" /></td>
    <td class="actions">
      <button class="btn-icon btn-primary save-btn" type="button">${t("common.save")}</button>
      <button class="btn-icon cancel-btn" type="button">${t("common.cancel")}</button>
    </td>`;
  tr.querySelector(".save-btn").addEventListener("click", async () => {
    const amount = parseAmount(tr.querySelector(".edit-amount").value);
    if (!Number.isFinite(amount) || amount <= 0) return;
    await State.updateIncome(year, item.id, {
      month: tr.querySelector(".edit-month").value,
      amount,
      description: tr.querySelector(".edit-description").value.trim(),
      date: tr.querySelector(".edit-date").value.trim(),
    });
    render();
  });
  tr.querySelector(".cancel-btn").addEventListener("click", render);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}

init();
