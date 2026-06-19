const express = require("express");
const router = express.Router();
const {
  AddBus,
  GetAllBuses,
  UpdateBus,
  DeleteBus,
  GetBusById,
  GetBusesByFromAndTo,
} = require("../Controllers/busController");
const authMiddleware = require("../middlewares/authMiddleware");

// ✅ public routes — no auth needed
router.get("/get", GetBusesByFromAndTo);

// ✅ protected routes
router.post("/add-bus", authMiddleware, AddBus);
router.post("/get-all-buses", authMiddleware, GetAllBuses);
router.put("/:id", authMiddleware, UpdateBus);
router.delete("/:id", authMiddleware, DeleteBus);
router.get("/:id", authMiddleware, GetBusById);

module.exports = router;