const KEY = "finance_expense_clipboard";

export function copyExpense({ amount, category, note }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ amount, category, note }));
  } catch {
    // localStorage non disponibile: incolla non funzionerà in questa sessione
  }
}

export function getClipboard() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
