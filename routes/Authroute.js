const express = require("express");
const router = express.Router();
const { registerUser, loginUser, getUserProfile, updateSalary } = require("../controllers/Authcontroller");
const { protect } = require("../middlewares/authmiddleware");

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Private routes
router.get("/profile", protect, getUserProfile);
router.put("/salary", protect, updateSalary);

module.exports = router;
