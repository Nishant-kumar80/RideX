const Bus = require("../models/busModel");
const Booking = require("../models/bookingsModel"); // ✅ added

// Add a new bus
const AddBus = async (req, res) => {
  try {
    const existingBus = await Bus.findOne({ busNumber: req.body.busNumber });
    if (existingBus) {
      return res.send({ message: "Bus already exists", success: false, data: null }); // ✅ added return
    }
    await new Bus(req.body).save();
    res.status(200).send({
      message: "Bus created successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).send({ success: false, message: error.message });
  }
};

// get all buses
const GetAllBuses = async (req, res) => {
  try {
    const buses = await Bus.find();
    buses.forEach(async (bus) => {
      const journey = new Date(bus.journeyDate);
      const departure = new Date(
        `${journey.getFullYear()}-${journey.getMonth() + 1}-${journey.getDate()} ${bus.departure}`
      );
      if (departure.getTime() - new Date().getTime() < 3600000) {
        await Bus.findByIdAndUpdate(bus._id, { status: "Completed" });
      }
    });

    const orderedBuses = buses.sort((a, b) => {
      if (a.status === "Completed" && b.status !== "Completed") return 1;
      else if (a.status !== "Completed" && b.status === "Completed") return -1;
      else return new Date(a.journeyDate) - new Date(b.journeyDate);
    });

    res.status(200).send({
      message: "Buses fetched successfully",
      success: true,
      data: orderedBuses,
    });
  } catch (error) {
    res.status(500).send({ message: "No Buses Found", success: false, data: error });
  }
};

// get buses by from and to
const GetBusesByFromAndTo = async (req, res) => {
  try {
    const buses = await Bus.find({
      from: req.query.from,
      to: req.query.to,
      journeyDate: req.query.journeyDate,
    });

    buses.forEach(async (bus) => {
      const journey = new Date(bus.journeyDate);
      const departure = new Date(
        `${journey.getFullYear()}-${journey.getMonth() + 1}-${journey.getDate()} ${bus.departure}`
      );
      if (departure.getTime() - new Date().getTime() < 3600000) {
        await Bus.findByIdAndUpdate(bus._id, { status: "Completed" });
      }
    });

    const filteredBuses = buses.filter((bus) => bus.status !== "Completed");
    res.status(200).send({
      message: "Buses fetched successfully",
      success: true,
      data: filteredBuses,
    });
  } catch (error) {
    res.status(500).send({ message: "No Buses Found", success: false, data: error });
  }
};

// update a bus
const UpdateBus = async (req, res) => {
  try {
    await Bus.findByIdAndUpdate(req.params.id, req.body);
    res.status(200).send({
      message: "Bus updated successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).send({ message: "Bus not found", success: false, data: error });
  }
};

// delete a bus + its bookings
const DeleteBus = async (req, res) => {
  try {
    await Bus.findByIdAndDelete(req.params.id);
    await Booking.deleteMany({ bus: req.params.id }); // ✅ delete all bookings for this bus
    res.status(200).send({
      message: "Bus deleted successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).send({ success: false, message: error.message });
  }
};

// get bus by id
const GetBusById = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);
    res.status(200).send({
      message: "Bus fetched successfully",
      success: true,
      data: bus,
    });
  } catch (error) {
    res.status(500).send({ success: false, message: error.message });
  }
};

module.exports = {
  AddBus,
  GetAllBuses,
  UpdateBus,
  DeleteBus,
  GetBusById,
  GetBusesByFromAndTo,
};