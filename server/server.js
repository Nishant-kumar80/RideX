const express = require("express");
const dns = require("dns");
// ✅ Fix DNS to reach MongoDB Atlas
dns.setServers(["1.1.1.1", "8.8.8.8"]);
require("dotenv").config();
const app = express();
const cors = require("cors");
const port = process.env.PORT || 5000;
const dbConfig = require("./config/dbConfig");
const bodyParser = require("body-parser");
const otpRoutes = require("./routes/otpRoutes");
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());
app.use("/api/users", require("./routes/usersRoutes"));
app.use("/api/buses", require("./routes/busesRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookings", require("./routes/bookingsRoutes"));
app.use("/api/cities", require("./routes/citiesRoutes"));
app.use("/api/otp", otpRoutes);
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});