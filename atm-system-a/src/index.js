const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json()); // Allows reading JSON in requests
app.use(express.static('public')); // Serves frontend files from /public

// File locations for storing users and transactions. Data is stored in JSON format.
const usersPath = path.join(__dirname, '../data/users.json');
const transPath = path.join(__dirname, '../data/transactions.json');

// Load and parse JSON files safely.
let users = [];
let transactions = [];

try {
    users = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));
} catch {
    console.log("users.json is missing or broken. using empty list");
    users = [];
}

try {
    transactions = JSON.parse(fs.readFileSync(transPath, 'utf-8'));
} catch {
    console.log("transactions.json is missing or broken. using empty list");
    transactions = [];
}

// Generate unique IDs for new users
let userIdCounter = users.length ? users[users.length - 1].id + 1 : 1;

// Helper function to save updated users to the file
function saveUsers() {
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
}

// Helper function to save updated transactions to the file
function saveTransactions() {
    fs.writeFileSync(transPath, JSON.stringify(transactions, null, 2));
}

/**
 * POST /register
 * Creates a new user with a starting balance
 */
app.post('/register', (req, res) => {
    const { name, balance } = req.body;

    // Basic validation
    if (!name || typeof balance !== 'number') {
        return res.status(400).json({ error: "Name or/and balance are required." });
    }

    if (balance < 0) {
        return res.status(400).json({ error: "Starting balance can not be negative." });
    }

    // Create the user object
    const newUser = {
        id: userIdCounter++,
        name,
        balance
    };

    users.push(newUser); // Add user to memory
    saveUsers(); // Save updated list to JSON file

    res.json({
        message: "User registered successfully.",
        user: newUser
    });
});

/**
 * GET /balance/:id
 * Returns selected user's balance
 */
app.get('/balance/:id', (req, res) => {
    const id = Number(req.params.id);

    if (isNaN(id)) return res.status(400).json({ error: "Invalid user ID." });

    const user = users.find(u => u.id === id);

    if (!user) return res.status(404).json({ error: "User not found." });

    res.json({ name: user.name, balance: user.balance });
});

/**
 * POST /deposit
 * Adds money to a user account
 */
app.post('/deposit', (req, res) => {
    const { id, amount } = req.body;

    // Validate input
    if (typeof id !== 'number' || typeof amount !== 'number') {
        return res.status(400).json({ error: "ID and amount must be numbers." });
    }

    if (amount <= 0) {
        return res.status(400).json({ error: "Amount must be greater than zero." });
    }

    const user = users.find(u => u.id === id);

    if (!user) return res.status(404).json({ error: "User not found." });

    user.balance += amount; // Add deposit
    saveUsers(); // Save new balance

    // Log transaction
    transactions.push({
        userId: id,
        type: "deposit",
        amount,
        date: new Date().toISOString()
    });
    saveTransactions();

    res.json({
        message: "Deposit successful.",
        newBalance: user.balance
    });
});

/**
 * POST /withdraw
 * Withdraws money from a user account
 */
app.post('/withdraw', (req, res) => {
    const { id, amount } = req.body;

    // Validate input
    if (typeof id !== 'number' || typeof amount !== 'number') {
        return res.status(400).json({ error: "ID and amount must be numbers." });
    }

    if (amount <= 0) {
        return res.status(400).json({ error: "Amount must be greater than zero." });
    }

    const user = users.find(u => u.id === id);

    if (!user) return res.status(404).json({ error: "User not found." });

    if (user.balance < amount) {
        return res.status(400).json({ error: "Insufficient funds." });
    }

    user.balance -= amount; // Subtract money
    saveUsers();

    // Log withdrawal
    transactions.push({
        userId: id,
        type: "withdraw",
        amount,
        date: new Date().toISOString()
    });
    saveTransactions();

    res.json({
        message: "Withdrawal successful.",
        newBalance: user.balance
    });
});

/**
 * GET /transactions/:id
 * Returns all transactions for a user
 */
app.get('/transactions/:id', (req, res) => {
    const id = Number(req.params.id);

    if (isNaN(id)) return res.status(400).json({ error: "Invalid user ID." });

    // Filter only transactions for this user
    const userTransactions = transactions.filter(t => t.userId === id);

    res.json({ transactions: userTransactions });
});

// Start API server
app.listen(3001, () => console.log("The project running on port 3001"));