const Booking = require("../models/bookingsModel");
const CancelledBooking = require("../models/cancelledBookingModel");
const Bus = require("../models/busModel");
const User = require("../models/usersModel");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const { sendBookingConfirmationEmail, sendCancellationEmail } = require("../helpers/emailService");
require("dotenv").config();

// ── Razorpay instance ─────────────────────────────────────────
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ── Create Razorpay Order ─────────────────────────────────────
const CreateOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100, // Razorpay needs paise (1 INR = 100 paise)
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    res.status(200).send({
      success: true,
      message: "Order created",
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    });
  } catch (error) {
    console.error("Razorpay order error:", error);
    res.status(500).send({
      success: false,
      message: "Failed to create payment order",
    });
  }
};

// ── Verify Razorpay Payment ───────────────────────────────────
const VerifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Generate signature to verify
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).send({
        success: false,
        message: "Payment verification failed. Invalid signature.",
      });
    }

    res.status(200).send({
      success: true,
      message: "Payment verified successfully",
      data: { transactionId: razorpay_payment_id },
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).send({
      success: false,
      message: "Payment verification failed",
    });
  }
};

// ── Book Seat ─────────────────────────────────────────────────
const BookSeat = async (req, res) => {
  try {
    const newBooking = new Booking({
      ...req.body,
      user: req.params.userId,
    });

    const user = await User.findById(req.params.userId);
    await newBooking.save();
    const bus = await Bus.findById(req.body.bus);

    // Handle per-category seat booking
    if (req.body.selectedSeatsDetail && bus.seatCategories?.length > 0) {
      req.body.selectedSeatsDetail.forEach(({ catType, seatNumber }) => {
        const catIndex = bus.seatCategories.findIndex((c) => c.type === catType);
        if (catIndex !== -1 && !bus.seatCategories[catIndex].seatsBooked.includes(seatNumber)) {
          bus.seatCategories[catIndex].seatsBooked.push(seatNumber);
        }
      });
    } else {
      bus.seatsBooked = [...(bus.seatsBooked || []), ...req.body.seats];
    }

    await bus.save();

    // Send confirmation email
    try {
      await sendBookingConfirmationEmail({
        userEmail: user.email,
        userName: user.name,
        bus,
        seats: req.body.seats,
        totalPrice: req.body.totalPrice || bus.price * req.body.seats.length,
      });
      console.log("✅ Booking confirmation email sent to", user.email);
    } catch (emailErr) {
      console.error("⚠️ Email send failed:", emailErr.message);
    }

    res.status(200).send({
      message: "Seat booked successfully",
      data: newBooking,
      user: user._id,
      success: true,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Booking failed", data: error, success: false });
  }
};

// ── Get All Bookings (Admin) ──────────────────────────────────
const GetAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate("bus").populate("user");
    res.status(200).send({ message: "All bookings", data: bookings, success: true });
  } catch (error) {
    res.status(500).send({ message: "Failed to get bookings", data: error, success: false });
  }
};

// ── Get Bookings by User ──────────────────────────────────────
const GetAllBookingsByUser = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.params.user_Id }).populate(["bus", "user"]);
    const validBookings = bookings.filter((b) => b.user !== null);
    res.status(200).send({ message: "Bookings fetched successfully", data: validBookings, success: true });
  } catch (error) {
    res.status(500).send({ message: "Bookings fetch failed", data: error, success: false });
  }
};

// ── Get Cancelled Bookings by User ────────────────────────────
const GetCancelledBookingsByUser = async (req, res) => {
  try {
    const cancelledBookings = await CancelledBooking.find({
      user: req.params.user_Id,
    }).populate("user");
    res.status(200).send({
      message: "Cancelled bookings fetched",
      data: cancelledBookings,
      success: true,
    });
  } catch (error) {
    res.status(500).send({ message: "Failed to fetch cancelled bookings", data: error, success: false });
  }
};

// ── Cancel Booking ────────────────────────────────────────────
const CancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.booking_id).populate("user");
    const bus = await Bus.findById(req.params.bus_id);

    if (!booking || !bus) {
      return res.status(404).send({ message: "Booking not found", success: false });
    }

    const user = booking.user;
    const seats = booking.seats;
    const selectedSeatsDetail = booking.selectedSeatsDetail || [];

    // ✅ Save to cancelledBookings before deleting
    const cancelledBooking = new CancelledBooking({
      user: user._id,
      bus: bus._id,
      seats,
      transactionId: booking.transactionId || "",
      busSnapshot: {
        name: bus.name,
        busNumber: bus.busNumber,
        from: bus.from,
        to: bus.to,
        departure: bus.departure,
        arrival: bus.arrival,
        journeyDate: bus.journeyDate,
        price: bus.price,
        busType: bus.busType,
      },
    });
    await cancelledBooking.save();

    await Booking.findByIdAndDelete(req.params.booking_id);

    // Remove seats from bus
    if (selectedSeatsDetail.length > 0 && bus.seatCategories?.length > 0) {
      selectedSeatsDetail.forEach(({ catType, seatNumber }) => {
        const catIndex = bus.seatCategories.findIndex((c) => c.type === catType);
        if (catIndex !== -1) {
          bus.seatCategories[catIndex].seatsBooked = bus.seatCategories[catIndex].seatsBooked.filter(
            (s) => s !== seatNumber
          );
        }
      });
    } else {
      bus.seatsBooked = (bus.seatsBooked || []).filter((seat) => !seats.includes(seat));
    }

    await bus.save();

    // Send cancellation email
    try {
      await sendCancellationEmail({ userEmail: user.email, userName: user.name, bus, seats });
      console.log("✅ Cancellation email sent to", user.email);
    } catch (emailErr) {
      console.error("⚠️ Cancellation email failed:", emailErr.message);
    }

    res.status(200).send({ message: "Booking cancelled successfully", success: true });
  } catch (error) {
    res.status(500).send({ message: "Booking cancellation failed", data: error, success: false });
  }
};

module.exports = {
  BookSeat,
  GetAllBookings,
  GetAllBookingsByUser,
  CancelBooking,
  GetCancelledBookingsByUser,
  CreateOrder,
  VerifyPayment,
};