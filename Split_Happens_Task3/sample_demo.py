from calculator import calculate_final_share

bill = 1500
tip_percentage = 10
people = 3

result = calculate_final_share(bill, tip_percentage, people)

print("\n========== SPLIT HAPPENS! ==========")
print("        TIP & BILL CALCULATOR")
print("====================================")
print(f"Bill amount       : Rs. {bill:.2f}")
print(f"Tip percentage    : {tip_percentage}%")
print(f"Number of people  : {people}")
print("------------------------------------")
print(f"Tip amount        : Rs. {result['tip']:.2f}")
print(f"Total bill        : Rs. {result['total']:.2f}")
print("------------------------------------")
print("INDIVIDUAL SHARES")

for i, share in enumerate(result["shares"], 1):
    print(f"Person {i}          : Rs. {share:.2f}")

print("====================================")