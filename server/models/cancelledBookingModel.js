const mongoose = require("mongoose");

const cancelledBookingSchema = new mongoose.Schema(
  {
    // Original booking reference info
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "buses",
      required: true,
    },
    seats: {
      type: Array,
      required: true,
    },
    transactionId: {
      type: String,
      default: "",
    },
    // Snapshot of bus data at time of cancellation
    // (in case bus gets deleted later)
    busSnapshot: {
      name: String,
      busNumber: Number,
      from: String,
      to: String,
      departure: String,
      arrival: String,
      journeyDate: String,
      price: Number,
      busType: String,
    },
    cancelledAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("cancelledbookings", cancelledBookingSchema);