const express = require("express");
const router = express.Router();
const { sendOTPEmail, verifyOTP } = require("../helpers/emailService");
const User = require("../models/usersModel");

// POST /api/otp/send  — send OTP to email
router.post("/send", async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({ success: false, message: "Email and name are required" });
    }

    // ── Check if email already registered ──
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered. Please login instead.",
      });
    }

    await sendOTPEmail(email, name);
    res.json({ success: true, message: "OTP sent to your email" });

  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({ success: false, message: "Failed to send OTP" });
  }
});

// POST /api/otp/verify — verify OTP
router.post("/verify", (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ success: false, message: "Email and OTP are required" });
  }
  const result = verifyOTP(email, otp);
  if (result.valid) {
    res.json({ success: true, message: "OTP verified successfully" });
  } else {
    res.status(400).json({ success: false, message: result.message });
  }
});

module.exports = router;