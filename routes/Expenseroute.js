const express = require("express");
const router = express.Router();
const { addExpense, getExpenses, deleteExpense } = require("../controllers/Expensecontroller");
const { protect } = require("../middlewares/authmiddleware");

// Add a new expense
router.post("/add", protect, addExpense);

// Get all expenses for logged-in user
router.get("/", protect, getExpenses);

// Delete an expense
router.delete("/:id", protect, deleteExpense);

module.exports = router;
