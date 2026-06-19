import React from "react";
import { useNavigate } from "react-router-dom";
import moment from "moment";

const BUS_TYPE_COLORS = {
  "AC Seater":                { bg: "bg-blue-950",   text: "text-blue-400",   border: "border-blue-900"   },
  "AC Sleeper":               { bg: "bg-purple-950", text: "text-purple-400", border: "border-purple-900" },
  "Non-AC Seater":            { bg: "bg-yellow-950", text: "text-yellow-400", border: "border-yellow-900" },
  "Non-AC Sleeper":           { bg: "bg-orange-950", text: "text-orange-400", border: "border-orange-900" },
  "Volvo AC":                 { bg: "bg-green-950",  text: "text-green-400",  border: "border-green-900"  },
  "Mini Bus":                 { bg: "bg-pink-950",   text: "text-pink-400",   border: "border-pink-900"   },
  "AC Seater + AC Sleeper":   { bg: "bg-cyan-950",   text: "text-cyan-400",   border: "border-cyan-900"   },
  "Sleeper + Seater":         { bg: "bg-rose-950",   text: "text-rose-400",   border: "border-rose-900"   },
};

function Bus({ bus }) {
  const navigate = useNavigate();

  const handleBook = () => {
    localStorage.setItem("idTrip", bus._id);
    if (localStorage.getItem("user_id")) {
      navigate(`/book-now/${bus._id}`);
    } else {
      navigate("/login");
    }
  };

  const hasCategories = bus.seatCategories?.length > 0;

  // Total available seats across all categories
  const totalAvailable = hasCategories
    ? bus.seatCategories.reduce((s, c) => s + c.capacity - (c.seatsBooked?.length || 0), 0)
    : (bus.capacity || 0) - (bus.seatsBooked?.length || 0);

  const totalCapacity = hasCategories
    ? bus.seatCategories.reduce((s, c) => s + c.capacity, 0)
    : bus.capacity || 0;

  // Starting price (lowest category price)
  const startingPrice = hasCategories
    ? Math.min(...bus.seatCategories.map((c) => c.price))
    : bus.price || 0;

  const isLowSeats = totalAvailable <= 5;
  const typeColors = BUS_TYPE_COLORS[bus.busType] || BUS_TYPE_COLORS["AC Seater"];

  const duration = moment(bus.arrival, "HH:mm").diff(moment(bus.departure, "HH:mm"), "minutes");
  const durationText = duration > 0
    ? `${Math.floor(duration / 60)}h ${duration % 60 > 0 ? `${duration % 60}m` : ""}`
    : "—";

  return (
    <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-4 hover:border-[#2a2a2a] transition-all duration-150">
      <div className="flex flex-col md:flex-row md:items-center gap-4">

        {/* Bus Name + Type */}
        <div className="flex items-center gap-3 md:w-52">
          <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center flex-shrink-0">
            <i className="ti ti-bus text-blue-400 text-xl" />
          </div>
          <div>
            <div className="text-white font-bold text-sm">{bus.name}</div>
            <div className="text-[#444] text-[10px] mt-0.5">
              {moment(bus.journeyDate).format("DD MMM YYYY")}
            </div>
            {/* Bus type badge */}
            {bus.busType && (
              <span className={`inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded-full border mt-1 ${typeColors.bg} ${typeColors.text} ${typeColors.border}`}>
                {bus.busType}
              </span>
            )}
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

        {/* Route */}
        <div className="flex items-center gap-3 flex-1">
          <div className="text-center">
            <div className="text-white font-bold text-base">
              {moment(bus.departure, "HH:mm").format("hh:mm A")}
            </div>
            <div className="text-[#555] text-xs mt-0.5">{bus.from}</div>
          </div>

          <div className="flex-1 flex flex-col items-center gap-1">
            <div className="text-[#333] text-[10px]">{durationText}</div>
            <div className="w-full flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
              <div className="flex-1 h-px bg-[#1c1c1c]" />
              <i className="ti ti-bus text-[#333] text-xs" />
              <div className="flex-1 h-px bg-[#1c1c1c]" />
              <div className="w-1.5 h-1.5 rounded-full bg-[#333] flex-shrink-0" />
            </div>
          </div>

          <div className="text-center">
            <div className="text-white font-bold text-base">
              {moment(bus.arrival, "HH:mm").format("hh:mm A")}
            </div>
            <div className="text-[#555] text-xs mt-0.5">{bus.to}</div>
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

        {/* Seat categories or simple seats */}
        <div className="md:w-40">
          {hasCategories ? (
            <div className="flex flex-col gap-1">
              {bus.seatCategories.map((cat) => {
                const avail = cat.capacity - (cat.seatsBooked?.length || 0);
                return (
                  <div key={cat.type} className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <i className={`ti ${cat.type.toLowerCase().includes("sleeper") ? "ti-bed" : "ti-armchair"} text-[#444] text-xs`} />
                      <span className="text-[#555] text-[10px]">{cat.type}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-semibold ${avail <= 3 ? "text-red-400" : "text-green-400"}`}>
                        {avail} left
                      </span>
                      <span className="text-blue-400 text-[10px] font-bold">₹{cat.price}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <div className={`text-xs font-semibold ${isLowSeats ? "text-red-400" : "text-green-400"}`}>
                {totalAvailable} seats left
              </div>
              <div className="w-full bg-[#1a1a1a] rounded-full h-1 mt-1">
                <div
                  className={`h-1 rounded-full ${isLowSeats ? "bg-red-500" : "bg-green-500"}`}
                  style={{ width: `${totalCapacity > 0 ? (totalAvailable / totalCapacity) * 100 : 0}%` }}
                />
              </div>
              {isLowSeats && (
                <span className="text-[9px] text-red-400 bg-red-950 px-2 py-0.5 rounded-full mt-1 inline-block">
                  Filling fast!
                </span>
              )}
            </div>
          )}
        </div>

        <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

        {/* Price + Amenities + Book */}
        <div className="flex md:flex-col items-center md:items-end gap-3 md:gap-1 md:w-36">
          <div className="text-right">
            {hasCategories ? (
              <>
                <div className="text-[#444] text-[9px]">starts from</div>
                <div className="text-blue-400 font-black text-xl">₹{startingPrice}</div>
              </>
            ) : (
              <>
                <div className="text-blue-400 font-black text-xl">₹{bus.price}</div>
                <div className="text-[#444] text-[10px]">per seat</div>
              </>
            )}
          </div>

          {/* Amenities */}
          {bus.amenities?.length > 0 && (
            <div className="flex gap-1 flex-wrap justify-end">
              {bus.amenities.slice(0, 4).map((a) => (
                <span key={a} title={a}
                  className="w-5 h-5 bg-[#1a1a1a] border border-[#222] rounded flex items-center justify-center">
                  <i className={`ti ti-${a === "WiFi" ? "wifi" : a === "Charging Point" ? "plug" : a === "Toilet" ? "shower-head" : a === "Entertainment" ? "device-tv" : "star"} text-[#444] text-[10px]`} />
                </span>
              ))}
              {bus.amenities.length > 4 && (
                <span className="text-[#333] text-[9px] flex items-center">+{bus.amenities.length - 4}</span>
              )}
            </div>
          )}

          <button onClick={handleBook}
            className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold px-5 py-2 rounded-lg transition-all duration-150 flex items-center gap-1.5 cursor-pointer">
            <i className="ti ti-ticket text-sm" />
            Book now
          </button>
        </div>

      </div>
    </div>
  );
}

export default Bus;