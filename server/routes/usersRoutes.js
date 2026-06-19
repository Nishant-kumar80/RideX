const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const {
  getAllClients,
  GetUserById,
  ChangePassword,
  UpdateUser,
} = require("../Controllers/usersController");

router.get("/get-all-users", authMiddleware, getAllClients);
router.get("/:userId", GetUserById);
router.put("/change-password/:id", authMiddleware, ChangePassword);
router.put("/:id", authMiddleware, UpdateUser);

module.exports = router;