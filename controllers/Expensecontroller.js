const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const User = require("../models/Usermodel");

// 📌 Add new expense
const addExpense = async (req, res) => {
  try {
    const userId = req.user._id;
    const { title, category, amount, paymentMethod, description, date } = req.body;

    if (!title || !amount) {
      return res.status(400).json({ message: "Title and amount are required" });
    }

    const expense = new Expense({
      userId,
      title,
      category,
      amount,
      paymentMethod,
      description,
      date,
    });

    const savedExpense = await expense.save();
    res.status(201).json(savedExpense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while adding expense" });
  }
};

// 📌 Get all expenses + spending warning
const getExpenses = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    // Fetch all expenses
    const expenses = await Expense.find({ userId }).sort({ date: -1 });

    // Calculate total expenses
    const totalExpenses = await Expense.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const spent = totalExpenses[0]?.total || 0;
    let warning = null;

    if (user.salary && spent >= 0.8 * user.salary) {
      warning = "⚠️ You have spent 80% of your salary!";
    }

    res.json({
      expenses,
      totalSpent: spent,
      salary: user.salary || 0,
      warning,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while fetching expenses" });
  }
};

// 📌 Delete expense
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) return res.status(404).json({ message: "Expense not found" });
    if (expense.userId.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Not authorized" });

    await expense.deleteOne();
    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while deleting expense" });
  }
};

module.exports = {
  addExpense,
  getExpenses,
  deleteExpense,
};
