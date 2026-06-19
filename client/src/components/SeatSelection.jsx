import React from "react";
import { useNavigate } from "react-router-dom";

const CAT_COLORS = {
  "AC Seater":        { bg: "bg-blue-950",   border: "border-blue-900",   text: "text-blue-400",   selected: "bg-blue-600 border-blue-500"    },
  "AC Sleeper":       { bg: "bg-purple-950", border: "border-purple-900", text: "text-purple-400", selected: "bg-purple-600 border-purple-500" },
  "Non-AC Seater":    { bg: "bg-yellow-950", border: "border-yellow-900", text: "text-yellow-400", selected: "bg-yellow-600 border-yellow-500" },
  "Non-AC Sleeper":   { bg: "bg-orange-950", border: "border-orange-900", text: "text-orange-400", selected: "bg-orange-600 border-orange-500" },
  "Volvo AC Seater":  { bg: "bg-green-950",  border: "border-green-900",  text: "text-green-400",  selected: "bg-green-600 border-green-500"   },
  "Volvo AC Sleeper": { bg: "bg-teal-950",   border: "border-teal-900",   text: "text-teal-400",   selected: "bg-teal-600 border-teal-500"     },
  "Semi Sleeper":     { bg: "bg-pink-950",   border: "border-pink-900",   text: "text-pink-400",   selected: "bg-pink-600 border-pink-500"     },
  "Seater":           { bg: "bg-blue-950",   border: "border-blue-900",   text: "text-blue-400",   selected: "bg-blue-600 border-blue-500"     },
  "Sleeper":          { bg: "bg-purple-950", border: "border-purple-900", text: "text-purple-400", selected: "bg-purple-600 border-purple-500" },
};

const getColors = (type) => CAT_COLORS[type] || CAT_COLORS["AC Seater"];

function SeatSelection({ selectedSeats, setSelectedSeats, bus }) {
  const navigate = useNavigate();

  const hasCategories = bus.seatCategories && bus.seatCategories.length > 0;

  const isSeatSelected = (catType, seatNumber) =>
    selectedSeats.some((s) => s.catType === catType && s.seatNumber === seatNumber);

  const toggleSeat = (catType, seatNumber, seatsBooked) => {
    if ((seatsBooked || []).includes(seatNumber)) return;
    if (isSeatSelected(catType, seatNumber)) {
      setSelectedSeats(selectedSeats.filter(
        (s) => !(s.catType === catType && s.seatNumber === seatNumber)
      ));
    } else {
      setSelectedSeats([...selectedSeats, { catType, seatNumber }]);
    }
  };

  // Fallback for old buses without seatCategories
  const selectOrUnselectOld = (seatNumber) => {
    if ((bus.seatsBooked || []).includes(seatNumber)) return;
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  return (
    <div className="flex flex-col gap-5">

      {/* Back Button */}
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[#555] hover:text-white transition-colors group w-fit">
        <div className="w-8 h-8 bg-[#111] border border-[#1c1c1c] rounded-lg flex items-center justify-center group-hover:border-[#333]">
          <i className="ti ti-arrow-left text-sm" />
        </div>
        <span className="text-sm">Back</span>
      </button>

      {/* Legend */}
      <div className="flex items-center gap-5 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-[#161616] border border-[#2a2a2a]" />
          <span className="text-[#555] text-xs">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-blue-600" />
          <span className="text-[#555] text-xs">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-red-950 border border-red-900" />
          <span className="text-[#555] text-xs">Booked</span>
        </div>
      </div>

      {/* NEW — Multiple seat category maps */}
      {hasCategories ? (
        <div className="flex flex-col gap-6">
          {bus.seatCategories.map((cat) => {
            const colors = getColors(cat.type);
            const available = cat.capacity - (cat.seatsBooked?.length || 0);
            const isSleeper = cat.type.toLowerCase().includes("sleeper");

            return (
              <div key={cat.type} className="bg-[#0f0f0f] border border-[#1c1c1c] rounded-2xl overflow-hidden">

                {/* Category Header */}
                <div className="px-5 py-3 border-b border-[#1c1c1c] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 ${colors.bg} border ${colors.border} rounded-lg flex items-center justify-center`}>
                      <i className={`ti ${isSleeper ? "ti-bed" : "ti-armchair"} ${colors.text} text-sm`} />
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{cat.type}</div>
                      <div className="text-[#444] text-[10px]">{available} of {cat.capacity} seats available</div>
                    </div>
                  </div>
                  <div className={`${colors.text} font-black text-xl`}>₹{cat.price}</div>
                </div>

                {/* Seat Grid */}
                <div className="p-5">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#1c1c1c]">
                    <div className="text-[#333] text-[10px] uppercase tracking-widest">Front</div>
                    <div className="w-8 h-8 rounded-full bg-[#161616] border border-[#2a2a2a] flex items-center justify-center">🚌</div>
                  </div>

                  <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(4, 2.5rem)" }}>
                    {Array.from({ length: cat.capacity }).map((_, key) => {
                      const seatNumber = key + 1;
                      const isBooked = (cat.seatsBooked || []).includes(seatNumber);
                      const isSelected = isSeatSelected(cat.type, seatNumber);
                      const isAisleAfter = key % 4 === 1;

                      let seatClass = "bg-[#161616] text-[#888] border-[#2a2a2a] hover:border-blue-500 hover:text-blue-400 cursor-pointer";
                      if (isSelected) seatClass = `${colors.selected} text-white scale-105 shadow-lg cursor-pointer`;
                      if (isBooked) seatClass = "bg-red-950 text-red-500 border-red-900 cursor-not-allowed opacity-60";

                      return (
                        <div key={key}
                          onClick={() => toggleSeat(cat.type, seatNumber, cat.seatsBooked)}
                          className={`w-10 h-10 rounded-lg border flex items-center justify-center text-xs font-bold transition-all duration-150 select-none ${seatClass}`}
                          style={isAisleAfter ? { marginRight: "0.75rem" } : {}}
                        >
                          {seatNumber}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#1c1c1c] text-[#333] text-[10px] uppercase tracking-widest text-right">Rear</div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // OLD fallback for buses without categories
        <div className="bg-[#0f0f0f] border border-[#1c1c1c] rounded-2xl p-5 w-fit">
          <div className="flex justify-between items-center mb-5 pb-4 border-b border-[#1c1c1c]">
            <div className="text-[#333] text-xs uppercase tracking-widest">Front</div>
            <div className="w-10 h-10 rounded-full bg-[#161616] border border-[#2a2a2a] flex items-center justify-center text-lg">🚌</div>
          </div>
          <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(4, 2.5rem)" }}>
            {Array.from(Array(bus.capacity).keys()).map((_, key) => {
              const seatNumber = key + 1;
              const isBooked = (bus.seatsBooked || []).includes(seatNumber);
              const isSelected = selectedSeats.includes(seatNumber);
              const isAisleAfter = key % 4 === 1;
              let seatClass = "bg-[#161616] text-[#888] border-[#2a2a2a] hover:border-blue-500 hover:text-blue-400 cursor-pointer";
              if (isSelected) seatClass = "bg-blue-600 text-white border-blue-500 scale-105 cursor-pointer";
              if (isBooked) seatClass = "bg-red-950 text-red-500 border-red-900 cursor-not-allowed opacity-60";
              return (
                <div key={key}
                  onClick={() => selectOrUnselectOld(seatNumber)}
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center text-xs font-bold transition-all duration-150 select-none ${seatClass}`}
                  style={isAisleAfter ? { marginRight: "0.75rem" } : {}}
                >
                  {seatNumber}
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-[#1c1c1c] text-[#333] text-xs uppercase tracking-widest text-right">Rear</div>
        </div>
      )}

      {/* Selected seats summary */}
      {selectedSeats.length > 0 && (
        <div className="bg-[#111] border border-[#1c1c1c] rounded-xl p-4">
          <div className="text-[#444] text-[10px] uppercase tracking-widest mb-2">Selected seats</div>
          {hasCategories ? (
            Object.entries(
              selectedSeats.reduce((acc, s) => {
                if (!acc[s.catType]) acc[s.catType] = [];
                acc[s.catType].push(s.seatNumber);
                return acc;
              }, {})
            ).map(([catType, seats]) => (
              <div key={catType} className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-[#555] text-xs">{catType}:</span>
                {seats.sort((a, b) => a - b).map((seat) => (
                  <span key={seat} className="bg-blue-950 text-blue-400 text-xs px-2 py-0.5 rounded-md font-semibold border border-blue-900">
                    {seat}
                  </span>
                ))}
              </div>
            ))
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              {selectedSeats.sort((a, b) => a - b).map((seat) => (
                <span key={seat} className="bg-blue-950 text-blue-400 text-xs px-2 py-0.5 rounded-md font-semibold border border-blue-900">
                  {seat}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SeatSelection;