
const billInput = document.querySelector("#bill");
const customTipInput = document.querySelector("#custom-tip");
const friendsList = document.querySelector("#friends-list");
const splitMode = document.querySelector("#split-mode");
const unequalFields = document.querySelector("#unequal-fields");
const contributions = document.querySelector("#contributions");
const errorMessage = document.querySelector("#error-message");

let selectedTip = 15;

// Cute avatars and their matching background colours
const avatarOptions = [
  { emoji: "🍟", color: "avatar-yellow" },
  { emoji: "🐸", color: "avatar-mint" },
  { emoji: "🧋", color: "avatar-peach" },
  { emoji: "🦋", color: "avatar-lav" },
  { emoji: "🍒", color: "avatar-peach" },
  { emoji: "🐻", color: "avatar-yellow" },
  { emoji: "🍋", color: "avatar-mint" },
  { emoji: "🐣", color: "avatar-yellow" },
  { emoji: "🍄", color: "avatar-peach" },
  { emoji: "🐰", color: "avatar-lav" },
  { emoji: "🍦", color: "avatar-mint" },
  { emoji: "🐱", color: "avatar-lav" }
];

const currency = amount =>
  `₹${Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

// Assign a unique avatar ID to each friend
function assignFriendIds() {
  document.querySelectorAll(".friend-row").forEach((row, index) => {
    if (!row.dataset.avatarId) {
      row.dataset.avatarId = index % avatarOptions.length;
    }
    updateFriendAvatar(row);
  });
}

function updateFriendAvatar(row) {
  const avatar = row.querySelector(".friend-avatar");
  const option = avatarOptions[
    Number(row.dataset.avatarId) % avatarOptions.length
  ];

  avatar.className = `friend-avatar ${option.color}`;
  avatar.textContent = option.emoji;
}

// Tip selection
document.querySelectorAll(".tip-choice").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tip-choice").forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");
    selectedTip = Number(button.dataset.tip);
    customTipInput.value = "";

    calculate();
  });
});

customTipInput.addEventListener("input", () => {
  document.querySelectorAll(".tip-choice").forEach(item =>
    item.classList.remove("active")
  );

  selectedTip = customTipInput.value === ""
    ? 0
    : Number(customTipInput.value);

  calculate();
});

// Get friend names
function friendNames() {
  return [...document.querySelectorAll(".friend-name")]
    .map(input => input.value.trim());
}

// Update friend count
function refreshFriendCount() {
  const count = document.querySelectorAll(".friend-row").length;

  document.querySelector("#friend-count").textContent =
    `${count} ${count === 1 ? "person" : "people"}`;
}

// Refresh unequal contribution fields
function refreshContributions() {
  const previous = new Map(
    [...contributions.querySelectorAll("input")]
      .map(input => [input.dataset.index, input.value])
  );

  contributions.innerHTML = "";

  friendNames().forEach((name, index) => {
    const row = document.createElement("label");
    row.className = "contribution-row";

    const title = document.createElement("span");
    title.textContent = name || `Person ${index + 1}`;

    const input = document.createElement("input");
    input.className = "text-input contribution-input";
    input.type = "number";
    input.min = "0";
    input.step = "0.01";
    input.placeholder = "₹ amount";
    input.dataset.index = index;
    input.value = previous.get(String(index)) || "";

    row.append(title, input);
    contributions.append(row);
  });
}

// Add friend
document.querySelector("#add-friend").addEventListener("click", () => {
  const count = document.querySelectorAll(".friend-row").length;

  if (count >= 20) {
    errorMessage.textContent =
      "Let's keep the dinner crew to 20 people or fewer.";
    return;
  }

  const row = document.createElement("div");
  row.className = "friend-row";

  const avatar = document.createElement("span");
  avatar.className = "friend-avatar";

  const option = avatarOptions[count % avatarOptions.length];

  avatar.textContent = option.emoji;
  avatar.classList.add(option.color);

  // Keep this friend's avatar consistent
  row.dataset.avatarId = count % avatarOptions.length;

  const input = document.createElement("input");
  input.className = "friend-name";
  input.value = `Friend ${count + 1}`;
  input.setAttribute("aria-label", `Friend ${count + 1} name`);

  const remove = document.createElement("button");
  remove.className = "remove-friend";
  remove.type = "button";
  remove.setAttribute("aria-label", "Remove friend");
  remove.textContent = "×";

  row.append(avatar, input, remove);
  friendsList.append(row);

  refreshFriendCount();
  refreshContributions();
  calculate();
});

// Remove friend
friendsList.addEventListener("click", event => {
  if (event.target.classList.contains("remove-friend")) {
    if (document.querySelectorAll(".friend-row").length <= 1) {
      errorMessage.textContent =
        "Keep at least one person in the dinner crew.";
      return;
    }

    event.target.closest(".friend-row").remove();

    refreshFriendCount();
    refreshContributions();
    calculate();
  }
});

// Friend name changes
friendsList.addEventListener("input", event => {
  if (event.target.classList.contains("friend-name")) {
    refreshContributions();
    calculate();
  }
});

// Equal / unequal splitting
splitMode.addEventListener("change", () => {
  unequalFields.classList.toggle(
    "hidden",
    splitMode.value !== "unequal"
  );

  refreshContributions();
  calculate();
});

// Display calculated results
function renderResults(data) {
  document.querySelector("#total-amount").textContent =
    currency(data.total);

  document.querySelector("#bill-summary").textContent =
    currency(data.bill);

  document.querySelector("#tip-summary").textContent =
    currency(data.tip);

  const list = document.querySelector("#results-list");
  list.innerHTML = "";

  const rows = [...document.querySelectorAll(".friend-row")];

  data.people.forEach((person, index) => {
    const row = document.createElement("div");
    row.className = "result-person";

    const avatar = document.createElement("span");
    avatar.className = "result-avatar";

    // Match the result avatar to the original friend
    const avatarId = Number(rows[index].dataset.avatarId);
    const option = avatarOptions[avatarId % avatarOptions.length];

    avatar.classList.add(option.color);
    avatar.textContent = option.emoji;

    const details = document.createElement("div");
    details.className = "person-details";

    const name = document.createElement("strong");
    name.textContent = person.name;

    const subtitle = document.createElement("small");
    subtitle.textContent = "Dinner contribution";

    details.append(name, subtitle);

    const amount = document.createElement("b");
    amount.textContent = currency(person.share);

    row.append(avatar, details, amount);
    list.append(row);
  });
}

// Send calculation request to Python Flask backend
async function calculate() {
  errorMessage.textContent = "";

  const names = friendNames();

  const payload = {
    bill: billInput.value,
    tip_percentage: customTipInput.value === ""
      ? selectedTip
      : customTipInput.value,
    names,
    mode: splitMode.value
  };

  if (splitMode.value === "unequal") {
    payload.contributions = [
      ...contributions.querySelectorAll("input")
    ].map(input => input.value);
  }

  try {
    const response = await fetch("/api/calculate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Something went wrong.");
    }

    renderResults(data);

  } catch (error) {
    errorMessage.textContent = error.message;
  }
}

// Calculate button
document.querySelector("#calculate")
  .addEventListener("click", calculate);

billInput.addEventListener("input", calculate);

// Copy breakdown
document.querySelector("#copy-result").addEventListener("click", async () => {
  const rows = [
    ...document.querySelectorAll(".result-person")
  ].map(row => {
    return `${row.querySelector(".person-details strong").textContent}: ${
      row.querySelector("b").textContent
    }`;
  });

  const text = `Split Happens! — Bill breakdown
Bill: ${document.querySelector("#bill-summary").textContent}
Tip: ${document.querySelector("#tip-summary").textContent}
Total: ${document.querySelector("#total-amount").textContent}
${rows.join("\n")}`;

  try {
    await navigator.clipboard.writeText(text);

    document.querySelector("#copy-result").textContent =
      "✓ Copied!";

  } catch {
    errorMessage.textContent =
      "Copy wasn't available in this browser. You can select the breakdown manually.";
  }
});

// Reset calculator
document.querySelector("#reset").addEventListener("click", () => {
  billInput.value = "2500";
  selectedTip = 15;
  customTipInput.value = "";

  document.querySelectorAll(".tip-choice").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.tip === "15"
    );
  });

  friendsList.innerHTML = `
    <div class="friend-row" data-avatar-id="0">
      <span class="friend-avatar avatar-yellow">🍟</span>
      <input class="friend-name" value="Alex" aria-label="Friend 1 name">
      <button class="remove-friend" type="button" aria-label="Remove Alex">×</button>
    </div>

    <div class="friend-row" data-avatar-id="1">
      <span class="friend-avatar avatar-mint">🐸</span>
      <input class="friend-name" value="Sam" aria-label="Friend 2 name">
      <button class="remove-friend" type="button" aria-label="Remove Sam">×</button>
    </div>
  `;

  splitMode.value = "equal";
  unequalFields.classList.add("hidden");
  errorMessage.textContent = "";

  refreshFriendCount();
  refreshContributions();
  calculate();

  document.querySelector("#copy-result").textContent =
    "▣ Copy breakdown";
});

// Initial setup
assignFriendIds();
refreshFriendCount();
refreshContributions();
calculate();

