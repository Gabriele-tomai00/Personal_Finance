#!/usr/bin/env python3
"""Converte spese_personali_2026.xlsx nel formato JSON usato dalla webapp.

Uso:
    python3 migrate_xlsx.py <percorso_xlsx> <anno> <percorso_output_json>

Esempio:
    python3 migrate_xlsx.py ../spese_personali_2026.xlsx 2026 ../backend/data/finance.json
"""
import json
import sys
import uuid
from datetime import datetime, timezone

import openpyxl

MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
          "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"]

DEFAULT_CATEGORIES = ["Casa", "Cibo", "Trasporti", "Sport", "Ballo", "Aperitivi",
                       "Abbigliamento", "Abbonamenti", "Salute", "Regali", "Altro"]


def gen_id(prefix):
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def format_date(value):
    if value is None:
        return ""
    if isinstance(value, datetime):
        return value.strftime("%Y-%m-%d")
    return str(value)


def read_expenses(wb, month_name):
    sheet_name = month_name
    if sheet_name not in wb.sheetnames:
        return []
    ws = wb[sheet_name]
    expenses = []
    categories_seen = set()
    for row in ws.iter_rows(min_row=3, values_only=True):
        amount, category = row[0], row[1]
        note = row[2] if len(row) > 2 else None
        if amount is None and category is None:
            continue
        if amount is None:
            continue
        expenses.append({
            "id": gen_id("e"),
            "amount": round(float(amount), 2),
            "category": category or "Altro",
            "note": note or "",
        })
        if category:
            categories_seen.add(category)
    return expenses, categories_seen


def read_income(wb):
    if "ENTRATE" not in wb.sheetnames:
        return []
    ws = wb["ENTRATE"]
    income = []
    for row in ws.iter_rows(min_row=2, values_only=True):
        month, amount, description, date = (row + (None, None, None, None))[:4]
        if month is None or amount is None:
            continue
        income.append({
            "id": gen_id("i"),
            "month": str(month).lower(),
            "amount": round(float(amount), 2),
            "description": description or "",
            "date": format_date(date),
        })
    return income


def main():
    if len(sys.argv) != 4:
        print(__doc__)
        sys.exit(1)

    xlsx_path, year, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)

    expenses_by_month = {}
    all_categories = set(DEFAULT_CATEGORIES)
    for month in MONTHS:
        result = read_expenses(wb, month)
        exps, cats = result if result else ([], set())
        expenses_by_month[month] = exps
        all_categories |= cats

    income = read_income(wb)

    data = {
        "version": 1,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "categories": sorted(all_categories, key=lambda c: (c not in DEFAULT_CATEGORIES, DEFAULT_CATEGORIES.index(c) if c in DEFAULT_CATEGORIES else c)),
        "years": {
            year: {
                "expenses": expenses_by_month,
                "income": income,
            }
        },
    }

    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    total_expenses = sum(len(v) for v in expenses_by_month.values())
    print(f"Scritto {out_path}: {total_expenses} spese, {len(income)} entrate, {len(data['categories'])} categorie.")


if __name__ == "__main__":
    main()
