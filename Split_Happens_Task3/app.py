from decimal import Decimal, InvalidOperation
from flask import Flask, jsonify, render_template, request

from calculator import (
    calculate_tip,
    split_bill,
    split_unequally,
    calculate_final_share,
)

app = Flask(__name__)


def money_text(value):
    return f"{Decimal(str(value)):.2f}"


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/calculate")
def calculate():
    data = request.get_json(silent=True) or {}
    try:
        bill = Decimal(str(data.get("bill", "")))
        tip_percentage = Decimal(str(data.get("tip_percentage", "")))
        mode = data.get("mode", "equal")
        names = data.get("names", [])
        if not bill.is_finite() or not tip_percentage.is_finite():
            raise ValueError("Please enter valid numbers.")
        if bill < 0 or tip_percentage < 0 or tip_percentage > 1000:
            raise ValueError("Bill and tip must be non-negative; tip must be 1000% or less.")
        if not isinstance(names, list) or not names:
            raise ValueError("Add at least one friend.")

        tip = calculate_tip(bill, tip_percentage)
        total = (bill.quantize(Decimal("0.01")) + tip).quantize(Decimal("0.01"))

        clean_names = [str(n).strip()[:30] for n in names]
        if any(not n for n in clean_names):
            raise ValueError("Every person needs a name.")

        if mode == "equal":
            shares = split_bill(total, len(clean_names))
        elif mode == "unequal":
            contributions = data.get("contributions", [])
            if not isinstance(contributions, list) or len(contributions) != len(clean_names):
                raise ValueError("Enter a subtotal contribution for every person.")
            shares = split_unequally(bill, tip, contributions)
        else:
            raise ValueError("Choose equal or unequal splitting.")

        people = [
            {"name": name, "share": money_text(share)}
            for name, share in zip(clean_names, shares)
        ]
        return jsonify({
            "success": True,
            "bill": money_text(bill),
            "tip_percentage": money_text(tip_percentage),
            "tip": money_text(tip),
            "total": money_text(total),
            "people": people,
            "mode": mode,
        })
    except (ValueError, InvalidOperation, TypeError) as error:
        return jsonify({"success": False, "error": str(error)}), 400


if __name__ == "__main__":
    app.run(debug=True)
