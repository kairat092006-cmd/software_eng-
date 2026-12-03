# Expense Calculator (Python)

A small, beginner-friendly command-line application for a Software Engineering
audit assignment. You can add expenses, see the total, and see spending grouped
by category. Amounts and categories are validated.

No database, web server, authentication, APIs, or external services.
All sample data is fictional.

## Project structure

```
expense-app/
├── src/
│   ├── main.py                 # menu loop (the entry point)
│   └── expense_calculator.py   # core logic + input handling
└── tests/
    └── test_expense_calculator.py  # automated tests
```

## How to run the application

From the `expense-app` folder:

```
cd src
python3 main.py
```

Menu options:

1. **Add an expense** — asks for a description, an amount (must be a positive
   number, e.g. `12.50`), and a category (must be one of: Food, Transport,
   Housing, Fun, Other).
2. **Show total expenses** — prints the sum of everything added.
3. **Show expenses grouped by category** — prints each category's total.
4. **Quit**.

## How to run the tests

From the `expense-app` folder:

```
python3 -m unittest discover -s tests -v
```

The tests use Python's built-in `unittest` module, so nothing needs installing.

## Validation rules

- Amount must be a number greater than 0 (text, empty input, zero, and
  negatives are rejected with a friendly message).
- Category must match one of the five known names (case-insensitive; e.g.
  `food` or `FOOD` are accepted).
