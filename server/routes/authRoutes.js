const express = require("express");
const router = express.Router();

const { registerUser, loginUser, googleAuth,} = require("../controllers/authController");

// Normal authentication
router.post("/register", registerUser);
router.post("/login", loginUser);

// Google authentication
router.post("/google", googleAuth);

module.exports = router;