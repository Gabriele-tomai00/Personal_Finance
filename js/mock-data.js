// Placeholder sample data, committed to the repo so the static demo has
// something to show before it is wired up to a real backend. It contains no
// real personal data. To use the app for real, connect it to the backend API
// (see README.md) instead of relying on this file.
export const MOCK_DATA = {
  "version": 1,
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "categories": [
    "Housing",
    "Groceries",
    "Transport",
    "Leisure",
    "Other"
  ],
  "years": {
    "2026": {
      "expenses": {
        "gennaio": [
          { "id": "e_sample1", "amount": 650, "category": "Housing", "note": "Rent" },
          { "id": "e_sample2", "amount": 42.5, "category": "Groceries", "note": "Supermarket" },
          { "id": "e_sample3", "amount": 15, "category": "Transport", "note": "Monthly pass" }
        ],
        "febbraio": [
          { "id": "e_sample4", "amount": 650, "category": "Housing", "note": "Rent" },
          { "id": "e_sample5", "amount": 38, "category": "Groceries", "note": "Supermarket" },
          { "id": "e_sample6", "amount": 25, "category": "Leisure", "note": "Cinema" }
        ],
        "marzo": [],
        "aprile": [],
        "maggio": [],
        "giugno": [],
        "luglio": [],
        "agosto": [],
        "settembre": [],
        "ottobre": [],
        "novembre": [],
        "dicembre": []
      },
      "income": [
        { "id": "i_sample1", "month": "gennaio", "amount": 1800, "description": "Salary", "date": "" },
        { "id": "i_sample2", "month": "febbraio", "amount": 1800, "description": "Salary", "date": "" }
      ]
    }
  }
};
