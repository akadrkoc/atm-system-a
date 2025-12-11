// Shows the popup modal with the newly created user ID
function openModal(userId) {
    document.getElementById("modalUserId").innerText = userId;
    document.getElementById("idModal").classList.remove("hidden");
}

// Hides the modal
function closeModal() {
    document.getElementById("idModal").classList.add("hidden");
}

// Small message box for success/error feedback
function showNotification(message, type = "success") {
    const box = document.getElementById("notification");

    box.innerText = message;
    box.className = "";
    box.classList.add(type);
    box.classList.add("show");

    // Hide after 3 seconds
    setTimeout(() => {
        box.classList.remove("show");
    }, 3000);
}

// Creates a new user by sending name + balance to the backend
async function registerUser() {
    const name = document.getElementById("name").value;
    const balance = Number(document.getElementById("balance").value);

    // Basic validation
    if (!name || isNaN(balance) || balance < 0) {
        return showNotification("Please enter a valid name and balance.", "error");
    }

    // Send request to backend
    const res = await fetch("/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ name, balance })
    });

    const data = await res.json();

    if (data.error) return showNotification(data.error, "error");

    // Open the modal and show the new ID
    openModal(data.user.id);

    // Clear inputs
    document.getElementById("name").value = "";
    document.getElementById("balance").value = "";
}

// Fetches balance of a specific user ID
async function getBalance() {
    const id = document.getElementById("balanceId").value;

    if (!id) return showNotification("Enter a user ID.", "error");

    const res = await fetch(`/balance/${id}`);
    const data = await res.json();

    if (data.error) return showNotification(data.error, "error");

    // Show result on the page
    document.getElementById("balanceResult").innerText = `Balance: ${data.balance}`;
    showNotification("Balance loaded!");
}

// Adds money to a user's account
async function deposit() {
    const id = Number(document.getElementById("depositId").value);
    const amount = Number(document.getElementById("depositAmount").value);

    // Validate inputs
    if (!id || amount <= 0) {
        return showNotification("Enter a valid ID and amount.", "error");
    }

    const res = await fetch("/deposit", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id, amount })
    });

    const data = await res.json();

    if (data.error) return showNotification(data.error, "error");

    showNotification(`Deposit successful. New balance: ${data.newBalance}`);
}

// Removes money from a user's account
async function withdraw() {
    const id = Number(document.getElementById("withdrawId").value);
    const amount = Number(document.getElementById("withdrawAmount").value);

    if (!id || amount <= 0) {
        return showNotification("Enter a valid ID and amount.", "error");
    }

    const res = await fetch("/withdraw", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id, amount })
    });

    const data = await res.json();

    if (data.error) return showNotification(data.error, "error");

    showNotification(`Withdrawal successful. New balance: ${data.newBalance}`);
}

// Loads all past transactions for a user
async function getTransactions() {
    const id = document.getElementById("transId").value;

    if (!id) return showNotification("Enter a user ID.", "error");

    const res = await fetch(`/transactions/${id}`);
    const data = await res.json();

    document.getElementById("transResult").innerText =
        JSON.stringify(data.transactions, null, 2);

    showNotification("Transaction history loaded.");
}
