import { renderNav } from "./nav.js";
import { t, getLang, setLang, translatePage } from "./i18n.js";
import * as State from "./state.js";
import * as Api from "./api.js";

renderNav("settings.html");
translatePage();

const categoriesBody = document.getElementById("categories-body");
const addCategoryForm = document.getElementById("add-category-form");
const newCategoryInput = document.getElementById("new-category-input");
const addYearForm = document.getElementById("add-year-form");
const newYearInput = document.getElementById("new-year-input");
const exportBtn = document.getElementById("export-btn");
const importInput = document.getElementById("import-input");
const importFeedback = document.getElementById("import-feedback");
const langSelect = document.getElementById("lang-select");
const apiTokenInput = document.getElementById("api-token-input");
const saveTokenBtn = document.getElementById("save-token-btn");
const testConnectionBtn = document.getElementById("test-connection-btn");
const connectionFeedback = document.getElementById("connection-feedback");

async function init() {
  apiTokenInput.value = Api.getToken();
  await State.load();
  renderCategories();
  langSelect.value = getLang();

  addCategoryForm.addEventListener("submit", onAddCategory);
  addYearForm.addEventListener("submit", onAddYear);
  exportBtn.addEventListener("click", onExport);
  importInput.addEventListener("change", onImport);
  langSelect.addEventListener("change", () => setLang(langSelect.value));
  saveTokenBtn.addEventListener("click", onSaveToken);
  testConnectionBtn.addEventListener("click", onTestConnection);

  document.addEventListener("langchange", () => {
    translatePage();
    renderCategories();
  });
}

function renderCategories() {
  const categories = State.getCategories();
  categoriesBody.innerHTML = categories
    .map((cat) => {
      const inUse = State.categoryInUse(cat);
      return `
      <tr data-name="${escapeAttr(cat)}">
        <td><input type="text" class="category-name-input" value="${escapeAttr(cat)}" /></td>
        <td class="actions">
          <button class="btn-icon save-name-btn" type="button">${t("settings.saveNameButton")}</button>
          <button class="btn-icon btn-danger delete-category-btn" type="button" ${inUse ? `disabled title="${t("settings.deleteDisabledTitle")}"` : ""}>${t("common.delete")}</button>
        </td>
      </tr>`;
    })
    .join("");

  categoriesBody.querySelectorAll(".save-name-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const tr = btn.closest("tr");
      const oldName = tr.dataset.name;
      const newName = tr.querySelector(".category-name-input").value;
      const ok = await State.renameCategory(oldName, newName);
      if (!ok) alert(t("settings.invalidNameAlert"));
      renderCategories();
    });
  });

  categoriesBody.querySelectorAll(".delete-category-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const tr = btn.closest("tr");
      const name = tr.dataset.name;
      if (confirm(t("settings.confirmDeleteCategory", { name }))) {
        const ok = await State.deleteCategory(name);
        if (!ok) alert(t("settings.cannotDeleteAlert"));
        renderCategories();
      }
    });
  });
}

async function onAddCategory(e) {
  e.preventDefault();
  const ok = await State.addCategory(newCategoryInput.value);
  if (!ok) {
    alert(t("settings.invalidCategoryAlert"));
    return;
  }
  newCategoryInput.value = "";
  renderCategories();
}

async function onAddYear(e) {
  e.preventDefault();
  const year = newYearInput.value.trim();
  if (!/^\d{4}$/.test(year)) return;
  await State.createYear(year);
  newYearInput.value = "";
  alert(t("settings.yearCreatedAlert", { year }));
}

function onExport() {
  const data = State.getRawData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `finance-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

async function onImport() {
  const file = importInput.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!confirm(t("settings.confirmImport"))) {
      importInput.value = "";
      return;
    }
    await State.replaceAll(parsed);
    importFeedback.textContent = t("settings.importSuccess");
    renderCategories();
  } catch (err) {
    importFeedback.textContent = t("settings.importError", { message: err.message });
  } finally {
    importInput.value = "";
  }
}

function onSaveToken() {
  Api.setToken(apiTokenInput.value.trim());
  // Reload so the page re-fetches data with the new token: anything loaded
  // before the token was set (e.g. on first visit) is a placeholder that
  // would otherwise conflict with the server's real data on the next save.
  location.reload();
}

async function onTestConnection() {
  try {
    await Api.getData();
    connectionFeedback.textContent = t("settings.connectionOk");
  } catch (err) {
    connectionFeedback.textContent = t("settings.connectionError", { message: err.message });
  }
}

function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}

init();
