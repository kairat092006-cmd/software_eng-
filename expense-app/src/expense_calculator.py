"""Core expense logic and menu actions for the Expense Calculator."""

CATEGORIES = ("Food", "Transport", "Housing", "Fun", "Other")


def validate_amount(raw: str) -> float | None:
    """Return the amount as a float, or None if it is not a valid positive number."""
    try:
        amount = float(raw)
    except (TypeError, ValueError):
        return None
    if amount <= 0:
        return None
    return amount


def validate_category(raw: str) -> str | None:
    """Return a known category name, or None if the category is not recognised."""
    cleaned = raw.strip().capitalize()
    return cleaned if cleaned in CATEGORIES else None


def add_expense(expenses: list[dict], description: str, amount: float, category: str) -> dict:
    """Create a new expense entry and store it in the expenses list."""
    expense = {
        "description": description.strip() or "(no description)",
        "amount": round(amount, 2),
        "category": category,
    }
    expenses.append(expense)
    return expense


def calculate_total(expenses: list[dict]) -> float:
    """Return the sum of all expense amounts."""
    return round(sum(expense["amount"] for expense in expenses), 2)


def group_by_category(expenses: list[dict]) -> dict[str, float]:
    """Return total spending per category, sorted by category name."""
    totals: dict[str, float] = {}
    for expense in expenses:
        category = expense["category"]
        totals[category] = totals.get(category, 0.0) + expense["amount"]
    return dict(sorted(totals.items()))


def format_money(amount: float) -> str:
    """Format an amount with two decimals, e.g. 12.5 -> 12.50."""
    return f"{amount:.2f}"


def handle_add(expenses: list[dict]) -> None:
    """Ask the user for an expense and add it if it is valid."""
    print()
    description = input("Description (e.g. Lunch): ").strip()

    raw_amount = input("Amount in pounds (e.g. 12.50): ").strip()
    amount = validate_amount(raw_amount)
    if amount is None:
        print("Invalid amount. Please enter a positive number, e.g. 12.50")
        return

    print("Categories:", ", ".join(CATEGORIES))
    category = validate_category(input("Category: "))
    if category is None:
        print("Invalid category. Please choose one from the list above.")
        return

    add_expense(expenses, description, amount, category)
    print(f"Added {description or '(no description)'}: £{format_money(amount)} ({category})")


def handle_total(expenses: list[dict]) -> None:
    """Print the total of all expenses."""
    print()
    if not expenses:
        print("No expenses recorded yet.")
        return
    print(f"Total expenses: £{format_money(calculate_total(expenses))}")


def handle_group(expenses: list[dict]) -> None:
    """Print total spending per category."""
    print()
    if not expenses:
        print("No expenses recorded yet.")
        return
    totals = group_by_category(expenses)
    print("Expenses by category:")
    for category, total in totals.items():
        print(f"  {category}: £{format_money(total)}")
