import React, { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { axiosInstance } from "../helpers/axiosInstance";
import { HideLoading, ShowLoading } from "../redux/alertsSlice";
import Bus from "../components/Bus";
import { message } from "antd";
import { Helmet } from "react-helmet-async";

export const AMENITY_ICONS = {
  "WiFi":             "ti-wifi",
  "Charging Point":   "ti-plug",
  "Water Bottle":     "ti-bottle",
  "Blanket & Pillow": "ti-bed",
  "Live Tracking":    "ti-map-pin",
  "Entertainment":    "ti-device-tv",
  "Toilet":           "ti-shower-head",
  "First Aid":        "ti-first-aid-kit",
};

export const BUS_TYPE_COLORS = {
  "AC Seater":                { bg: "bg-blue-950",   text: "text-blue-400",   border: "border-blue-900"   },
  "AC Sleeper":               { bg: "bg-purple-950", text: "text-purple-400", border: "border-purple-900" },
  "Non-AC Seater":            { bg: "bg-yellow-950", text: "text-yellow-400", border: "border-yellow-900" },
  "Non-AC Sleeper":           { bg: "bg-orange-950", text: "text-orange-400", border: "border-orange-900" },
  "Volvo AC":                 { bg: "bg-green-950",  text: "text-green-400",  border: "border-green-900"  },
  "Mini Bus":                 { bg: "bg-pink-950",   text: "text-pink-400",   border: "border-pink-900"   },
  "AC Seater + AC Sleeper":   { bg: "bg-cyan-950",   text: "text-cyan-400",   border: "border-cyan-900"   },
  "Sleeper + Seater":         { bg: "bg-rose-950",   text: "text-rose-400",   border: "border-rose-900"   },
};

function Home() {
  const dispatch = useDispatch();
  const [allBuses, setAllBuses] = useState([]);       // all upcoming buses (auto loaded)
  const [searchBuses, setSearchBuses] = useState([]); // search results
  const [cities, setCities] = useState([]);
  const [filters, setFilters] = useState({});
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTypeFilter, setActiveTypeFilter] = useState("All");
  const [activeAmenityFilter, setActiveAmenityFilter] = useState([]);

  // ✅ Load all upcoming buses on page load
  const loadAllBuses = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axiosInstance.post("/api/buses/get-all-buses");
      if (data.success) {
        // Only show "Yet to start" and "Running" buses, sorted by journey date then departure
        const upcoming = data.data
          .filter((b) => b.status !== "Completed")
          .sort((a, b) => {
            const dateA = new Date(`${a.journeyDate} ${a.departure}`);
            const dateB = new Date(`${b.journeyDate} ${b.departure}`);
            return dateA - dateB;
          });
        setAllBuses(upcoming);
      }
    } catch (error) {
      console.error("Failed to load buses", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllBuses();
    axiosInstance.get("/api/cities/get-all-cities")
      .then((r) => setCities(r.data.data))
      .catch(() => message.error("Failed to load cities"));
  }, [loadAllBuses]);

  const getBusesByFilter = useCallback(async () => {
    const { from, to, journeyDate } = filters;
    if (!from || !to || !journeyDate) return;
    dispatch(ShowLoading());
    try {
      const { data } = await axiosInstance.get(
        `/api/buses/get?from=${from}&to=${to}&journeyDate=${journeyDate}`
      );
      setSearchBuses(data.data);
      setSearched(true);
      setActiveTypeFilter("All");
      setActiveAmenityFilter([]);
    } catch (error) {
      message.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      dispatch(HideLoading());
    }
  }, [filters, dispatch]);

  const isFormComplete = filters.from && filters.to && filters.journeyDate;

  // Use search results if searched, else all upcoming buses
  const activeBuses = searched ? searchBuses : allBuses;

  const availableTypes = ["All", ...new Set(activeBuses.map((b) => b.busType).filter(Boolean))];

  const filteredBuses = activeBuses.filter((bus) => {
    const typeMatch = activeTypeFilter === "All" || bus.busType === activeTypeFilter;
    const amenityMatch =
      activeAmenityFilter.length === 0 ||
      activeAmenityFilter.every((a) => bus.amenities?.includes(a));
    return typeMatch && amenityMatch;
  });

  const toggleAmenityFilter = (amenity) => {
    setActiveAmenityFilter((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const clearSearch = () => {
    setSearched(false);
    setSearchBuses([]);
    setFilters({});
    setActiveTypeFilter("All");
    setActiveAmenityFilter([]);
  };

  return (
    <>
      <Helmet><title>RideX — Find your bus</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a] p-4">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Find your bus</h1>
          <p className="text-[#444] text-sm mt-1">Search routes or browse available buses below</p>
        </div>

        {/* Search Card */}
        <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <i className="ti ti-search text-blue-500 text-lg" />
            <span className="text-[#ccc] text-sm font-semibold">Search routes</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* FROM */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-[#444] uppercase tracking-widest">From</label>
              <div className="relative">
                <i className="ti ti-map-pin absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm z-10" />
                <select
                  className="w-full bg-[#0f0f0f] border border-[#222] text-[#ccc] text-sm rounded-lg pl-8 pr-3 py-2.5 outline-none focus:border-blue-600 transition-colors appearance-none cursor-pointer"
                  onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                  value={filters.from || ""}
                >
                  <option value="">Select city</option>
                  {cities.map((city, i) => (
                    <option key={i} value={city.ville}>{city.ville} — {city.region}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* TO */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-[#444] uppercase tracking-widest">To</label>
              <div className="relative">
                <i className="ti ti-map-pin absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm z-10" />
                <select
                  className="w-full bg-[#0f0f0f] border border-[#222] text-[#ccc] text-sm rounded-lg pl-8 pr-3 py-2.5 outline-none focus:border-blue-600 transition-colors appearance-none cursor-pointer"
                  onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                  value={filters.to || ""}
                >
                  <option value="">Select city</option>
                  {cities.map((city, i) => (
                    <option key={i} value={city.ville}>{city.ville} — {city.region}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* DATE */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-[#444] uppercase tracking-widest">Journey date</label>
              <div className="relative">
                <i className="ti ti-calendar absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm" />
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={filters.journeyDate || ""}
                  className="w-full bg-[#0f0f0f] border border-[#222] text-[#ccc] text-sm rounded-lg pl-8 pr-3 py-2.5 outline-none focus:border-blue-600 transition-colors cursor-pointer"
                  style={{ colorScheme: "dark" }}
                  onChange={(e) => setFilters({ ...filters, journeyDate: e.target.value })}
                />
              </div>
            </div>

            {/* SEARCH BUTTON */}
            <div className="flex flex-col justify-end">
              <button
                onClick={getBusesByFilter}
                disabled={!isFormComplete}
                className={`w-full py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                  isFormComplete
                    ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                    : "bg-[#1a1a1a] text-[#333] cursor-not-allowed border border-[#222]"
                }`}
              >
                <i className="ti ti-search text-base" />
                Search buses
              </button>
            </div>
          </div>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {searched ? (
              <>
                <i className="ti ti-search text-blue-400 text-sm" />
                <span className="text-white text-sm font-bold">
                  Search Results
                </span>
                <span className="text-[#444] text-xs">
                  — {filters.from} to {filters.to} · {moment(filters.journeyDate).format("DD MMM YYYY")}
                </span>
              </>
            ) : (
              <>
                <i className="ti ti-clock text-blue-400 text-sm" />
                <span className="text-white text-sm font-bold">Upcoming Buses</span>
                <span className="text-[#444] text-xs">— sorted by departure time</span>
              </>
            )}
          </div>

          {/* Clear search */}
          {searched && (
            <button onClick={clearSearch}
              className="flex items-center gap-1 text-[#555] hover:text-blue-400 text-xs font-semibold transition-colors cursor-pointer">
              <i className="ti ti-x text-xs" />
              Clear search
            </button>
          )}
        </div>

        {/* Filters row */}
        {activeBuses.length > 0 && (
          <div className="mb-4 space-y-3">
            <div className="text-[#555] text-sm">
              <span className="text-white font-semibold">{filteredBuses.length}</span>
              {" "}of{" "}
              <span className="text-white font-semibold">{activeBuses.length}</span>
              {" "}buses
            </div>

            {/* Bus type filter tabs */}
            <div className="flex flex-wrap gap-2">
              {availableTypes.map((type) => {
                const colors = BUS_TYPE_COLORS[type];
                const isActive = activeTypeFilter === type;
                return (
                  <button key={type} onClick={() => setActiveTypeFilter(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      isActive
                        ? type === "All"
                          ? "bg-blue-600 text-white border-blue-600"
                          : `${colors?.bg} ${colors?.text} ${colors?.border}`
                        : "bg-[#111] text-[#555] border-[#222] hover:border-[#333] hover:text-[#aaa]"
                    }`}>
                    {type}
                  </button>
                );
              })}
            </div>

            {/* Amenity filter chips */}
            <div className="flex flex-wrap gap-2">
              {Object.entries(AMENITY_ICONS).map(([amenity, icon]) => {
                const isActive = activeAmenityFilter.includes(amenity);
                return (
                  <button key={amenity} onClick={() => toggleAmenityFilter(amenity)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      isActive
                        ? "bg-blue-950 text-blue-400 border-blue-800"
                        : "bg-[#111] text-[#555] border-[#222] hover:border-[#333] hover:text-[#aaa]"
                    }`}>
                    <i className={`ti ${icon} text-sm`} />
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* No filter match */}
        {activeBuses.length > 0 && filteredBuses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-12 h-12 bg-[#111] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
              <i className="ti ti-filter-off text-[#333] text-xl" />
            </div>
            <div className="text-[#444] text-sm font-medium">No buses match your filters</div>
            <button onClick={() => { setActiveTypeFilter("All"); setActiveAmenityFilter([]); }}
              className="text-blue-400 text-xs font-semibold hover:text-blue-300 transition-colors cursor-pointer">
              Clear filters
            </button>
          </div>
        )}

        {/* Bus List */}
        <div className="flex flex-col gap-3">
          {loading ? (
            // Loading skeleton
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-4 animate-pulse">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#1a1a1a] rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-[#1a1a1a] rounded w-32" />
                      <div className="h-2 bg-[#1a1a1a] rounded w-20" />
                    </div>
                    <div className="h-8 bg-[#1a1a1a] rounded w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredBuses.length > 0 ? (
            filteredBuses.map((bus, index) => (
              <Bus key={index} bus={bus} />
            ))
          ) : searched && searchBuses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-14 h-14 bg-[#111] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
                <i className="ti ti-bus-off text-[#333] text-2xl" />
              </div>
              <div className="text-[#444] text-sm font-medium">No buses found for this route</div>
              <div className="text-[#333] text-xs">Try a different date or city</div>
            </div>
          ) : !loading && allBuses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-14 h-14 bg-[#111] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
                <i className="ti ti-bus text-[#333] text-2xl" />
              </div>
              <div className="text-[#444] text-sm font-medium">No buses available right now</div>
              <div className="text-[#333] text-xs">Check back later or search a specific route</div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}

// need moment for section title
import moment from "moment";

export default Home;