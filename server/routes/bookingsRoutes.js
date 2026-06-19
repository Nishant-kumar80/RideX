const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const {
  BookSeat,
  GetAllBookings,
  GetAllBookingsByUser,
  CancelBooking,
  GetCancelledBookingsByUser,
  CreateOrder,
  VerifyPayment,
} = require("../Controllers/bookingController");

// ── Payment routes ────────────────────────────────────────────
router.post("/create-order", authMiddleware, CreateOrder);
router.post("/verify-payment", authMiddleware, VerifyPayment);

// ── Booking routes ────────────────────────────────────────────
router.post("/book-seat/:userId", BookSeat);
router.get("/get-all-bookings", authMiddleware, GetAllBookings);
router.get("/cancelled/:user_Id", authMiddleware, GetCancelledBookingsByUser);
router.get("/:user_Id", authMiddleware, GetAllBookingsByUser);
router.delete("/:booking_id/:user_id/:bus_id", authMiddleware, CancelBooking);

module.exports = router;