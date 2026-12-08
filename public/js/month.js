import { renderNav, getQueryParam, setQueryParams, populateYearSelect, currentYear } from "./nav.js";
import { formatCurrency, parseAmount } from "./format.js";
import { MONTH_KEYS } from "./constants.js";
import { t, monthLabel, getMonthOptions, translatePage } from "./i18n.js";
import { copyExpense, getClipboard } from "./clipboard.js";
import * as State from "./state.js";

renderNav("month.html");
translatePage();

const yearSelect = document.getElementById("year-select");
const monthSelect = document.getElementById("month-select");
const form = document.getElementById("expense-form");
const amountInput = document.getElementById("amount-input");
const categorySelect = document.getElementById("category-select");
const noteInput = document.getElementById("note-input");
const tbody = document.getElementById("expenses-body");
const totalEl = document.getElementById("month-total");
const prevBtn = document.getElementById("prev-month");
const nextBtn = document.getElementById("next-month");
const pasteBtn = document.getElementById("paste-btn");

let year, month;

async function init() {
  await State.load();
  const years = State.getYearKeys();
  year = getQueryParam("year", years.includes(currentYear()) ? currentYear() : years[years.length - 1] || currentYear());
  month = getQueryParam("month", MONTH_KEYS[new Date().getMonth()]);
  if (!MONTH_KEYS.includes(month)) month = MONTH_KEYS[0];

  populateYearSelect(yearSelect, years, year);
  populateMonthSelect();
  populateCategorySelect();
  render();

  yearSelect.addEventListener("change", () => navigate(yearSelect.value, month));
  monthSelect.addEventListener("change", () => navigate(year, monthSelect.value));
  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
  form.addEventListener("submit", onSubmit);
  pasteBtn.addEventListener("click", onPaste);
  updatePasteButton();

  document.addEventListener("langchange", () => {
    translatePage();
    populateMonthSelect();
    populateCategorySelect();
    updatePasteButton();
    render();
  });
}

function populateMonthSelect() {
  monthSelect.innerHTML = getMonthOptions().map((m) => `<option value="${m.key}">${m.label}</option>`).join("");
  monthSelect.value = month;
}

function updatePasteButton() {
  const clip = getClipboard();
  pasteBtn.textContent = t("month.pasteButton");
  pasteBtn.disabled = !clip;
  pasteBtn.title = clip
    ? t("month.pasteTooltip", {
        amount: formatCurrency(clip.amount),
        category: clip.category,
        note: clip.note ? ` · ${clip.note}` : "",
      })
    : t("month.pasteNone");
}

async function onPaste() {
  const clip = getClipboard();
  if (!clip) return;
  await State.addExpense(year, month, { ...clip });
  render();
}

function populateCategorySelect() {
  categorySelect.innerHTML = State.getCategories()
    .map((c) => `<option value="${c}">${c}</option>`)
    .join("");
}

function navigate(y, m) {
  setQueryParams({ year: y, month: m });
}

function step(delta) {
  let idx = MONTH_KEYS.indexOf(month) + delta;
  let y = parseInt(year, 10);
  if (idx < 0) {
    idx = 11;
    y -= 1;
  }
  if (idx > 11) {
    idx = 0;
    y += 1;
  }
  navigate(String(y), MONTH_KEYS[idx]);
}

async function onSubmit(e) {
  e.preventDefault();
  const amount = parseAmount(amountInput.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    amountInput.focus();
    return;
  }
  await State.addExpense(year, month, {
    amount,
    category: categorySelect.value,
    note: noteInput.value.trim(),
  });
  amountInput.value = "";
  noteInput.value = "";
  amountInput.focus();
  render();
}

function render() {
  document.getElementById("page-heading").textContent = `${monthLabel(month)} ${year}`;
  const expenses = State.getExpenses(year, month);
  if (expenses.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state">${t("month.empty")}</td></tr>`;
  } else {
    tbody.innerHTML = expenses.map(rowHtml).join("");
    attachRowHandlers();
  }
  totalEl.textContent = formatCurrency(State.monthTotal(year, month));
}

function rowHtml(e) {
  return `
    <tr data-id="${e.id}">
      <td class="num">${formatCurrency(e.amount)}</td>
      <td><span class="pill">${escapeHtml(e.category)}</span></td>
      <td>${escapeHtml(e.note || "")}</td>
      <td class="actions">
        <button class="btn-icon copy-btn" type="button" title="${t("month.copyTitle")}">📋</button>
        <button class="btn-icon edit-btn" type="button">${t("common.edit")}</button>
        <button class="btn-icon btn-danger delete-btn" type="button">${t("common.delete")}</button>
      </td>
    </tr>`;
}

function attachRowHandlers() {
  tbody.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tr = btn.closest("tr");
      const expense = State.getExpenses(year, month).find((x) => x.id === tr.dataset.id);
      copyExpense(expense);
      updatePasteButton();
    });
  });
  tbody.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tr = btn.closest("tr");
      const expense = State.getExpenses(year, month).find((x) => x.id === tr.dataset.id);
      editRow(tr, expense);
    });
  });
  tbody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const tr = btn.closest("tr");
      if (confirm(t("month.confirmDelete"))) {
        await State.deleteExpense(year, month, tr.dataset.id);
        render();
      }
    });
  });
}

function editRow(tr, expense) {
  const categoryOptions = State.getCategories()
    .map((c) => `<option value="${c}" ${c === expense.category ? "selected" : ""}>${c}</option>`)
    .join("");
  tr.innerHTML = `
    <td><input type="number" step="0.01" min="0.01" value="${expense.amount}" class="edit-amount" /></td>
    <td><select class="edit-category">${categoryOptions}</select></td>
    <td><input type="text" value="${escapeAttr(expense.note || "")}" class="edit-note field-note" /></td>
    <td class="actions">
      <button class="btn-icon btn-primary save-btn" type="button">${t("common.save")}</button>
      <button class="btn-icon cancel-btn" type="button">${t("common.cancel")}</button>
    </td>`;
  tr.querySelector(".save-btn").addEventListener("click", async () => {
    const amount = parseAmount(tr.querySelector(".edit-amount").value);
    if (!Number.isFinite(amount) || amount <= 0) return;
    const category = tr.querySelector(".edit-category").value;
    const note = tr.querySelector(".edit-note").value.trim();
    await State.updateExpense(year, month, expense.id, { amount, category, note });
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
