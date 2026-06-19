const mongoose = require("mongoose");
require("dotenv").config();

const citySchema = new mongoose.Schema({ ville: String });
const City = mongoose.model("cities", citySchema);

const cities = [
  // Bihar
  { ville: "Patna" }, { ville: "Gaya" }, { ville: "Muzaffarpur" },
  { ville: "Bhagalpur" }, { ville: "Darbhanga" }, { ville: "Purnia" },
  { ville: "Arrah" }, { ville: "Begusarai" }, { ville: "Katihar" },
  { ville: "Munger" }, { ville: "Chapra" }, { ville: "Hajipur" },
  { ville: "Sasaram" }, { ville: "Nalanda" }, { ville: "Sitamarhi" },
  // Major Indian Cities
  { ville: "Delhi" }, { ville: "Mumbai" }, { ville: "Kolkata" },
  { ville: "Chennai" }, { ville: "Bangalore" }, { ville: "Hyderabad" },
  { ville: "Pune" }, { ville: "Ahmedabad" }, { ville: "Jaipur" },
  { ville: "Lucknow" }, { ville: "Varanasi" }, { ville: "Agra" },
  { ville: "Kanpur" }, { ville: "Allahabad" }, { ville: "Ranchi" },
  { ville: "Bhubaneswar" }, { ville: "Chandigarh" }, { ville: "Indore" },
  { ville: "Bhopal" }, { ville: "Nagpur" }, { ville: "Surat" },
  { ville: "Amritsar" }, { ville: "Dehradun" }, { ville: "Guwahati" },
];

const seed = async () => {
  await mongoose.connect(process.env.mongo_url);
  await City.deleteMany({});
  await City.insertMany(cities);
  console.log("✅ Cities seeded successfully!");
  process.exit();
};

seed();