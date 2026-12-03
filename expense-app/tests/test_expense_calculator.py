"""Executable automated tests for the Expense Calculator (run with: python3 -m unittest discover -s tests)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

from expense_calculator import (  # noqa: E402
    add_expense,
    calculate_total,
    group_by_category,
    validate_amount,
    validate_category,
)


class ValidateAmountTests(unittest.TestCase):
    def test_accepts_positive_number(self):
        self.assertEqual(validate_amount("12.50"), 12.5)

    def test_rejects_zero_and_negative(self):
        self.assertIsNone(validate_amount("0"))
        self.assertIsNone(validate_amount("-3"))

    def test_rejects_non_numeric_text(self):
        self.assertIsNone(validate_amount("abc"))
        self.assertIsNone(validate_amount(""))


class ValidateCategoryTests(unittest.TestCase):
    def test_accepts_known_category_ignoring_case(self):
        self.assertEqual(validate_category("  fOoD "), "Food")

    def test_rejects_unknown_category(self):
        self.assertIsNone(validate_category("Holiday"))


class TotalsTests(unittest.TestCase):
    def test_add_and_calculate_total(self):
        expenses: list[dict] = []
        add_expense(expenses, "Lunch", 7.25, "Food")
        add_expense(expenses, "Bus ticket", 2.75, "Transport")
        self.assertEqual(calculate_total(expenses), 10.0)

    def test_empty_list_totals_zero(self):
        self.assertEqual(calculate_total([]), 0.0)


class GroupTests(unittest.TestCase):
    def test_groups_by_category(self):
        expenses: list[dict] = []
        add_expense(expenses, "Lunch", 7.25, "Food")
        add_expense(expenses, "Bus", 2.75, "Transport")
        add_expense(expenses, "Coffee", 3.00, "Food")
        self.assertEqual(
            group_by_category(expenses),
            {"Food": 10.25, "Transport": 2.75},
        )

    def test_empty_list_groups_nothing(self):
        self.assertEqual(group_by_category([]), {})


if __name__ == "__main__":
    unittest.main()
