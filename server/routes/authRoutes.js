const express = require("express");
const router = express.Router();

const {
  CreateUser,
  Login,
  ResetPassword,
  UpdatePassword,
} = require("../Controllers/authController");

router.post("/create-user", CreateUser);
router.post("/login", Login);

// Disabled email routes for now
// router.post("/requestPasswordReset", ResetPassword);
// router.post("/resetPassword/:userId/:resetString", UpdatePassword);

module.exports = router;