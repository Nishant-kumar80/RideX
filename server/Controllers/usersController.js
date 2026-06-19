const User = require("../models/usersModel");
const bcrypt = require("bcryptjs");

// get user by id

const GetUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    res.send({
      message: "User fetched successfully",
      success: true,
      data: user,
    });
  } catch (error) {
    res.send({
      message: error.message,
      success: false,
      data: null,
    });
  }
};

// get all users
const getAllClients = async (req, res) => {
  try {
    // if the user is an admin, dont display him in the list of users
    const users = await User.find({ isAdmin: false });
    res.send({
      message: "Users fetched successfully",
      success: true,
      data: users,
    });
  } catch (error) {
    res.send({
      message: error.message,
      success: false,
      data: null,
    });
  }
};

const ChangePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).send({ success: false, message: "User not found" });
    }

    // Check old password is correct
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).send({ success: false, message: "Current password is incorrect" });
    }

    // Hash new password and save
    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await user.save();

    res.status(200).send({ success: true, message: "Password changed successfully" });
  } catch (error) {
    res.status(500).send({ success: false, message: error.message });
  }
};

const UpdateUser = async (req, res) => {
  try {
    const { name } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true }
    );
    if (!user) {
      return res.status(404).send({ success: false, message: "User not found" });
    }
    res.status(200).send({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).send({ success: false, message: error.message });
  }
};

module.exports = { GetUserById, getAllClients, ChangePassword, UpdateUser };
