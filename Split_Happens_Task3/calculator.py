"""Reusable bill, tip, and splitting calculations for Split Happens!."""

from decimal import Decimal, ROUND_HALF_UP, InvalidOperation


CENT = Decimal("0.01")


def _money(value):
    """Convert a numeric value to Decimal safely."""
    try:
        amount = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError("Please enter a valid number.")
    if not amount.is_finite():
        raise ValueError("Please enter a valid number.")
    return amount


def calculate_tip(bill_amount, tip_percentage):
    """Return the tip amount for a bill and percentage."""
    bill = _money(bill_amount)
    percentage = _money(tip_percentage)
    if bill < 0 or percentage < 0:
        raise ValueError("Bill and tip percentage cannot be negative.")
    return (bill * percentage / Decimal("100")).quantize(CENT, rounding=ROUND_HALF_UP)


def split_bill(total_amount, number_of_people):
    """Split a total evenly; return shares that add up exactly to the total."""
    total = _money(total_amount).quantize(CENT, rounding=ROUND_HALF_UP)
    if total < 0:
        raise ValueError("Total cannot be negative.")
    if isinstance(number_of_people, bool) or int(number_of_people) != number_of_people:
        raise ValueError("Number of people must be a whole number.")
    count = int(number_of_people)
    if count < 1:
        raise ValueError("There must be at least one person.")

    cents = int(total * 100)
    base, remainder = divmod(cents, count)
    return [Decimal(base + (1 if i < remainder else 0)) / 100 for i in range(count)]


def split_unequally(bill_amount, tip_amount, contributions):
    """Allocate bill and tip proportionally to each person's bill contribution.

    Contributions are the amounts each person owes before tip. The tip is
    distributed proportionally. If all contributions are zero, equal shares
    are used for the tip.
    """
    bill = _money(bill_amount).quantize(CENT, rounding=ROUND_HALF_UP)
    tip = _money(tip_amount).quantize(CENT, rounding=ROUND_HALF_UP)
    values = [_money(v).quantize(CENT, rounding=ROUND_HALF_UP) for v in contributions]

    if not values:
        raise ValueError("Add at least one person's contribution.")
    if bill < 0 or tip < 0 or any(v < 0 for v in values):
        raise ValueError("Amounts cannot be negative.")
    contribution_total = sum(values, Decimal("0.00"))
    if contribution_total != bill:
        raise ValueError("Individual contributions must add up to the bill subtotal.")

    if contribution_total == 0:
        tip_shares = split_bill(tip, len(values))
    else:
        raw = [(tip * v / contribution_total).quantize(CENT, rounding=ROUND_HALF_UP) for v in values]
        difference = tip - sum(raw, Decimal("0.00"))
        # Correct any rounding difference on the final person's share.
        raw[-1] += difference
        tip_shares = raw

    return [values[i] + tip_shares[i] for i in range(len(values))]


def calculate_final_share(bill_amount, tip_percentage, number_of_people):
    """Combine tip calculation and equal splitting; return a result dictionary."""
    bill = _money(bill_amount).quantize(CENT, rounding=ROUND_HALF_UP)
    tip = calculate_tip(bill, tip_percentage)
    total = bill + tip
    shares = split_bill(total, number_of_people)
    return {
        "bill": bill,
        "tip_percentage": _money(tip_percentage),
        "tip": tip,
        "total": total,
        "shares": shares,
    }
