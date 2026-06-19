const mongoose = require("mongoose");

console.log("MONGO_URI:", process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI);

const connection = mongoose.connection;

connection.on("connected", () => {
  console.log("MongoDB connection successful");
});

connection.on("error", (error) => {
  console.log("MongoDB connection failed");
  console.log(error);
});

module.exports = mongoose;