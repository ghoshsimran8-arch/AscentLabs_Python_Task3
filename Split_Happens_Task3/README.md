# Split Happens! 🧾

A playful, responsive tip and bill-splitting calculator built with Python, Flask, HTML, CSS, and JavaScript.

## Features

- Calculate tips using preset or custom percentages.
- Split the final bill evenly between friends.
- Support unequal individual bill contributions, with the tip allocated proportionally.
- Show a clear per-person payment breakdown.
- Add and remove friends.
- Copy the final breakdown.
- Responsive layout with a lavender, butter-yellow, mint, peach, and navy visual theme.
- Input validation and money rounding to two decimal places.

## Requirements

- Python 3.9 or newer
- pip

## Run locally

1. Open this folder in VS Code.
2. Open the VS Code terminal in the project folder.
3. Create a virtual environment:

   ```powershell
   python -m venv venv
   ```

4. Activate it on Windows PowerShell:

   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

5. Install dependencies:

   ```powershell
   pip install -r requirements.txt
   ```

6. Start the Flask app:

   ```powershell
   python app.py
   ```

7. Open the local address shown in the terminal, usually `http://127.0.0.1:5000`.

## How to use

1. Enter the bill subtotal.
2. Select a tip percentage or enter a custom percentage.
3. Add, rename, or remove friends.
4. Choose an equal split or custom individual contributions.
5. Select **Split the bill** to see the breakdown.
6. Use **Copy breakdown** to copy the result.

For an unequal split, enter each person's share of the bill subtotal. The shares must add up to the original bill amount. The tip is then allocated proportionally.

## Project structure

```text
Split_Happens_Task3/
├── app.py
├── calculator.py
├── requirements.txt
├── README.md
├── sample_run.txt
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── script.js
```

## Screenshots

### 1. Python Terminal Sample Run
![Terminal Sample Run](screenshots/terminal.png)

### 2. Split Happens! Website
![Website Home Page](screenshots/website-home.png)

### 3. Bill Calculation Results
![Calculation Results](screenshots/calculation-results.png)

## Calculation example

For a ₹2,500 bill and a 15% tip:
- Tip: ₹375
- Total: ₹2,875
- Four equal shares: ₹718.75 each

## Notes

This is a learning project. It does not process payments or store personal information. The currency display is currently set to Indian rupees (₹).
