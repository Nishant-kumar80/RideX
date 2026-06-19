const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  bus:  { type: mongoose.Schema.Types.ObjectId, ref: "buses" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  seats: { type: Array, default: [] },
  // ✅ NEW — stores category info per seat
  selectedSeatsDetail: {
    type: [{ catType: String, seatNumber: Number }],
    default: [],
  },
  transactionId: { type: String },
  totalPrice:    { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("bookings", bookingSchema);
