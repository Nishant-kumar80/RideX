const User = require("../models/usersModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const PasswordReset = require("../models/passwordResetModel");
// const nodemailer = require("nodemailer"); // ❌ disabled for now
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

/*
========================================
EMAIL SETUP (DISABLED FOR NOW)
========================================

// let transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     user: process.env.EMAIL,
//     pass: process.env.PASSWORD,
//   },
// });

// transporter.verify((error, success) => {
//   if (error) {
//     console.log(error);
//   } else {
//     console.log("Ready for messages");
//   }
// });
*/

// REGISTER
const CreateUser = async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });

    if (existingUser) {
      return res.send({
        message: "User already exists",
        success: false,
      });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10); // ✅ fixed
    req.body.password = hashedPassword;

    const newUser = new User(req.body);
    await newUser.save();

    res.send({
      message: "User created successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).send({
      message: error.message,
      success: false,
    });
  }
};

// ================= LOGIN USER =================
const Login = async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });

    if (!existingUser) {
      return res.send({
        message: "User does not exist",
        success: false,
        data: null,
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      req.body.password,
      existingUser.password
    );

    if (!isPasswordCorrect) {
      return res.send({
        message: "Incorrect password",
        success: false,
        data: null,
      });
    }

    const token = jwt.sign(
      { userId: existingUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.send({
      message: "User logged in successfully",
      success: true,
      data: token,
      user: existingUser,
    });
  } catch (error) {
    res.send({
      message: error.message,
      success: false,
      data: null,
    });
  }
};

// ================= RESET PASSWORD (EMAIL DISABLED) =================
const ResetPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).send({
        status: "FAILED",
        message: "Email does not exist",
      });
    }

    const resetString = uuidv4() + user._id;

    // delete old reset records
    await PasswordReset.deleteMany({ userId: user._id });

    // hash reset string
    const hashedResetString = await bcrypt.hash(resetString, 10);

    const newReset = new PasswordReset({
      userId: user._id,
      resetString: hashedResetString,
      createdAt: Date.now(),
      expiresAt: Date.now() + 3600000,
    });

    await newReset.save();

    // ❌ EMAIL DISABLED HERE
    console.log("📩 Reset email skipped (disabled for now)");

    res.status(200).send({
      status: "PENDING",
      message: "Password reset requested (email disabled)",
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      status: "FAILED",
      message: "Something went wrong",
    });
  }
};

// ================= UPDATE PASSWORD =================
const UpdatePassword = async (req, res) => {
  let { userId, resetString } = req.params;
  let { newPassword } = req.body;

  try {
    const result = await PasswordReset.find({ userId });

    if (result.length === 0) {
      return res.status(400).send({
        status: "FAILED",
        message: "Reset link expired or invalid",
      });
    }

    const { expiresAt, resetString: hashedResetString } = result[0];

    if (expiresAt < Date.now()) {
      await PasswordReset.deleteOne({ userId });

      return res.status(410).send({
        status: "FAILED",
        message: "Reset link expired",
      });
    }

    const match = await bcrypt.compare(resetString, hashedResetString);

    if (!match) {
      return res.status(400).send({
        status: "FAILED",
        message: "Invalid reset details",
      });
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await User.updateOne(
      { _id: userId },
      { password: hashedNewPassword }
    );

    await PasswordReset.deleteOne({ userId });

    res.status(200).send({
      status: "SUCCESS",
      message: "Password updated successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      status: "FAILED",
      message: "Error updating password",
    });
  }
};

module.exports = {
  CreateUser,
  Login,
  ResetPassword,
  UpdatePassword,
};