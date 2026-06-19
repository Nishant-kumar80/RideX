import { Helmet } from "react-helmet-async";
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Bus from "../components/Bus";
import { message } from "antd";
import { Link, useNavigate } from "react-router-dom";

function Index() {
  const navigate = useNavigate();
  const [buses, setBuses] = useState([]);
  const [cities, setCities] = useState([]);
  const [filters, setFilters] = useState({});
  const [searched, setSearched] = useState(false);

  const getBusesByFilter = useCallback(async () => {
    const { from, to, journeyDate } = filters;
    if (!from || !to || !journeyDate) return;
    try {
      const { data } = await axios.get(
        `http://localhost:5000/api/buses/get?from=${from}&to=${to}&journeyDate=${journeyDate}`
      );
      setBuses(data.data);
      setSearched(true);
    } catch (error) {
      message.error(error?.response?.data?.message || "Something went wrong");
    }
  }, [filters]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/cities/get-all-cities").then((response) => {
      setCities(response.data.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (filters.from && filters.to && filters.journeyDate) {
      getBusesByFilter();
    }
  }, [filters, getBusesByFilter]);

  const isFormComplete = filters.from && filters.to && filters.journeyDate;

  return (
    <>
      <Helmet><title>RideX — Book Bus Tickets Online</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a]">

        {/* NAVBAR */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[#1c1c1c]">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-lg">R</div>
              <div>
                <div className="text-white font-black text-lg leading-none">RideX</div>
                <div className="text-[#444] text-[10px]">Bus Booking</div>
              </div>
            </div>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-[#555] hover:text-white text-sm transition-colors">Features</a>
              <a href="#how" className="text-[#555] hover:text-white text-sm transition-colors">How it works</a>
              <a href="#routes" className="text-[#555] hover:text-white text-sm transition-colors">Routes</a>
            </div>

            <div className="flex items-center gap-3">
              <Link to="/login" className="text-[#888] hover:text-white text-sm font-medium transition-colors px-4 py-2">
                Sign in
              </Link>
              <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors">
                Get started free
              </Link>
            </div>
          </div>
        </nav>

        {/* HERO SECTION */}
        <div className="relative overflow-hidden">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/20 to-transparent pointer-events-none" />
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 pt-36 pb-20 text-center relative z-10">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-950/50 border border-blue-900/50 text-blue-400 text-xs px-4 py-2 rounded-full mb-8">
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
              Now available across 40+ Indian cities
            </div>

            <h1 className="text-white font-black text-5xl md:text-7xl leading-tight mb-6">
              Travel smarter,<br />
              <span className="text-blue-400">book faster.</span>
            </h1>
            <p className="text-[#555] text-lg md:text-xl max-w-2xl mx-auto mb-12">
              Search thousands of bus routes across India. Choose your seat, pay securely and get your ticket instantly.
            </p>

            {/* SEARCH BOX */}
            <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-4 max-w-4xl mx-auto shadow-2xl shadow-black/50">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">

                {/* FROM */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-[#444] uppercase tracking-widest text-left flex items-center gap-1">
                    <i className="ti ti-map-pin text-blue-500 text-xs" /> From
                  </label>
                  <select
                    className="w-full bg-[#0f0f0f] border border-[#222] text-[#ccc] text-sm rounded-xl px-3 py-3 outline-none focus:border-blue-600 transition-colors appearance-none cursor-pointer"
                    onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                  >
                    <option value="">Select origin</option>
                    {cities.map((city, index) => (
                      <option key={index} value={city.ville}>{city.ville} — {city.region}</option>
                    ))}
                  </select>
                </div>

                {/* TO */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-[#444] uppercase tracking-widest text-left flex items-center gap-1">
                    <i className="ti ti-map-pin text-blue-500 text-xs" /> To
                  </label>
                  <select
                    className="w-full bg-[#0f0f0f] border border-[#222] text-[#ccc] text-sm rounded-xl px-3 py-3 outline-none focus:border-blue-600 transition-colors appearance-none cursor-pointer"
                    onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                  >
                    <option value="">Select destination</option>
                    {cities.map((city, index) => (
                      <option key={index} value={city.ville}>{city.ville} — {city.region}</option>
                    ))}
                  </select>
                </div>

                {/* DATE */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-[#444] uppercase tracking-widest text-left flex items-center gap-1">
                    <i className="ti ti-calendar text-blue-500 text-xs" /> Journey Date
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full bg-[#0f0f0f] border border-[#222] text-[#ccc] text-sm rounded-xl px-3 py-3 outline-none focus:border-blue-600 transition-colors cursor-pointer"
                    style={{ colorScheme: "dark" }}
                    onClick={(e) => e.target.showPicker()}
                    onChange={(e) => setFilters({ ...filters, journeyDate: e.target.value })}
                  />
                </div>

                {/* SEARCH BUTTON */}
                <div className="flex flex-col justify-end">
                  <button
                    onClick={getBusesByFilter}
                    disabled={!isFormComplete}
                    className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all
                      ${isFormComplete
                        ? "bg-blue-600 hover:bg-blue-700 active:scale-95 text-white"
                        : "bg-[#1a1a1a] text-[#333] cursor-not-allowed border border-[#222]"
                      }`}
                  >
                    <i className="ti ti-search text-base" />
                    Search Buses
                  </button>
                </div>
              </div>
            </div>

            {/* STATS */}
            <div className="flex items-center justify-center gap-10 mt-12">
              {[
                { value: "500+", label: "Routes available" },
                { value: "50k+", label: "Happy passengers" },
                { value: "40+", label: "Cities covered" },
                { value: "99%", label: "On-time rate" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-white font-black text-2xl">{stat.value}</div>
                  <div className="text-[#444] text-xs mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BUS RESULTS */}
        {searched && (
          <div className="max-w-7xl mx-auto px-6 pb-16">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-[#555] text-sm">
                {buses.length > 0
                  ? <span><span className="text-white font-semibold">{buses.length}</span> buses found</span>
                  : "No buses found"
                }
              </div>
              <button
                onClick={() => navigate("/login")}
                className="text-blue-500 text-xs hover:text-blue-400 transition-colors flex items-center gap-1"
              >
                Login to book <i className="ti ti-arrow-right text-xs" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {buses.length > 0 ? (
                buses.map((bus, index) => <Bus key={index} bus={bus} />)
              ) : (
                <div className="flex flex-col items-center py-16 gap-3">
                  <div className="w-14 h-14 bg-[#111] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
                    <i className="ti ti-bus-off text-[#333] text-2xl" />
                  </div>
                  <div className="text-[#444] text-sm">No buses found for this route</div>
                  <div className="text-[#333] text-xs">Try a different date or city</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* HOW IT WORKS */}
        {!searched && (
          <div id="how" className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-10">
              <div className="text-blue-500 text-xs uppercase tracking-widest mb-2">Simple process</div>
              <h2 className="text-white font-black text-3xl">How RideX works</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { step: "01", icon: "ti-search", title: "Search", desc: "Enter your origin, destination and travel date" },
                { step: "02", icon: "ti-bus", title: "Choose bus", desc: "Pick from available buses that match your route" },
                { step: "03", icon: "ti-armchair", title: "Select seat", desc: "Choose your preferred seat from the seat map" },
                { step: "04", icon: "ti-credit-card", title: "Pay & go", desc: "Pay securely and get your ticket instantly" },
              ].map((item, i) => (
                <div key={i} className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5 relative">
                  <div className="text-[#1c1c1c] font-black text-4xl absolute top-4 right-4">{item.step}</div>
                  <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center mb-4">
                    <i className={`ti ${item.icon} text-blue-400 text-lg`} />
                  </div>
                  <div className="text-white font-bold text-sm mb-1">{item.title}</div>
                  <div className="text-[#444] text-xs leading-relaxed">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FEATURES */}
        {!searched && (
          <div id="features" className="max-w-7xl mx-auto px-6 py-8">
            <div className="text-center mb-10">
              <div className="text-blue-500 text-xs uppercase tracking-widest mb-2">Why RideX</div>
              <h2 className="text-white font-black text-3xl">Everything you need</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: "ti-bolt", title: "Instant Booking", desc: "Book your ticket in under 2 minutes. No queues, no waiting." },
                { icon: "ti-shield-check", title: "100% Secure", desc: "Your payment and personal data are fully encrypted and safe." },
                { icon: "ti-ticket", title: "Easy Cancellation", desc: "Cancel your booking anytime directly from your account." },
                { icon: "ti-map-pin", title: "40+ Cities", desc: "We cover all major cities and towns across India." },
                { icon: "ti-headset", title: "24/7 Support", desc: "Our support team is always ready to help you." },
                { icon: "ti-device-mobile", title: "Mobile Friendly", desc: "Book from any device — phone, tablet or desktop." },
              ].map((feature, i) => (
                <div key={i} className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5 flex items-start gap-4 hover:border-[#2a2a2a] transition-colors">
                  <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center flex-shrink-0">
                    <i className={`ti ${feature.icon} text-blue-400 text-lg`} />
                  </div>
                  <div>
                    <div className="text-white font-bold text-sm mb-1">{feature.title}</div>
                    <div className="text-[#444] text-xs leading-relaxed">{feature.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* POPULAR ROUTES */}
        {!searched && (
          <div id="routes" className="max-w-7xl mx-auto px-6 py-8">
            <div className="text-center mb-10">
              <div className="text-blue-500 text-xs uppercase tracking-widest mb-2">Most booked</div>
              <h2 className="text-white font-black text-3xl">Popular routes</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { from: "Patna", to: "Delhi", price: "₹850", duration: "12h" },
                { from: "Patna", to: "Kolkata", price: "₹650", duration: "8h" },
                { from: "Delhi", to: "Mumbai", price: "₹1200", duration: "16h" },
                { from: "Bangalore", to: "Chennai", price: "₹450", duration: "6h" },
                { from: "Mumbai", to: "Pune", price: "₹250", duration: "3h" },
                { from: "Delhi", to: "Agra", price: "₹320", duration: "4h" },
                { from: "Patna", to: "Varanasi", price: "₹350", duration: "5h" },
                { from: "Lucknow", to: "Delhi", price: "₹550", duration: "7h" },
              ].map((route, i) => (
                <div
                  key={i}
                  onClick={() => navigate("/login")}
                  className="bg-[#111] border border-[#1c1c1c] rounded-xl p-4 cursor-pointer hover:border-blue-900 hover:bg-[#141414] transition-all group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="text-white text-sm font-bold">{route.from}</div>
                    <i className="ti ti-arrow-right text-[#333] text-xs group-hover:text-blue-500 transition-colors" />
                    <div className="text-white text-sm font-bold">{route.to}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-blue-400 font-black text-base">{route.price}</div>
                    <div className="text-[#444] text-xs">{route.duration}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA SECTION */}
        {!searched && (
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="bg-gradient-to-r from-blue-950 to-[#111] border border-blue-900/30 rounded-2xl p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-5"
                style={{
                  backgroundImage: `radial-gradient(circle at 1px 1px, #3b82f6 1px, transparent 0)`,
                  backgroundSize: "30px 30px"
                }}
              />
              <div className="relative z-10">
                <h2 className="text-white font-black text-3xl mb-3">Ready to travel with RideX?</h2>
                <p className="text-[#555] text-sm mb-8 max-w-md mx-auto">
                  Join thousands of travelers who book their bus tickets with RideX every day
                </p>
                <div className="flex items-center justify-center gap-3">
                  <Link
                    to="/register"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors text-sm flex items-center gap-2"
                  >
                    <i className="ti ti-user-plus text-base" />
                    Create free account
                  </Link>
                  <Link
                    to="/login"
                    className="bg-[#0a0a0a] border border-[#222] hover:border-[#333] text-[#888] hover:text-white font-semibold px-8 py-3 rounded-xl transition-all text-sm"
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="border-t border-[#1c1c1c] py-8">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-sm">R</div>
              <div className="text-white font-black">RideX</div>
            </div>
            <div className="text-[#333] text-xs">© 2026 RideX. All rights reserved.</div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-[#444] hover:text-white text-xs transition-colors">Login</Link>
              <Link to="/register" className="text-[#444] hover:text-white text-xs transition-colors">Register</Link>
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}

export default Index;