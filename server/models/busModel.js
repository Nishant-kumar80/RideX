const mongoose = require("mongoose");

const seatCategorySchema = new mongoose.Schema({
  type:        { type: String, required: true },
  price:       { type: Number, required: true },
  capacity:    { type: Number, required: true },
  seatsBooked: { type: [Number], default: [] },
});

const busSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  busNumber:   { type: Number, required: true },
  from:        { type: String, required: true },
  to:          { type: String, required: true },
  departure:   { type: String, required: true },
  arrival:     { type: String, required: true },
  journeyDate: { type: String, required: true },
  status:      { type: String, default: "Yet to start" },

  // ✅ No enum — supports any bus type including combined ones
  busType:     { type: String, default: "AC Seater" },
  amenities:   { type: [String], default: [] },

  // ✅ Multiple seat categories with individual prices
  seatCategories: { type: [seatCategorySchema], default: [] },

  // Keep for backward compatibility
  capacity:    { type: Number, default: 0 },
  price:       { type: Number, default: 0 },
  seatsBooked: { type: Array, default: [] },
});

module.exports = mongoose.model("buses", busSchema);