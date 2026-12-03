"""Expense Calculator - a beginner-friendly command-line application."""

from expense_calculator import handle_add, handle_group, handle_total


def print_menu() -> None:
    print()
    print("=== Expense Calculator ===")
    print("1) Add an expense")
    print("2) Show total expenses")
    print("3) Show expenses grouped by category")
    print("4) Quit")


def main() -> int:
    expenses: list[dict] = []
    while True:
        print_menu()
        choice = input("Choose an option (1-4): ").strip()
        if choice == "1":
            handle_add(expenses)
        elif choice == "2":
            handle_total(expenses)
        elif choice == "3":
            handle_group(expenses)
        elif choice == "4":
            print("Goodbye!")
            return 0


if __name__ == "__main__":
    raise SystemExit(main())
