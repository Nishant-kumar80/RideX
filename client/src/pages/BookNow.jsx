import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { axiosInstance } from "../helpers/axiosInstance";
import { HideLoading, ShowLoading } from "../redux/alertsSlice";
import { message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import SeatSelection from "../components/SeatSelection";
import PaymentModal from "../components/PaymentModal";
import { Helmet } from "react-helmet-async";
import moment from "moment";

function BookNow() {
  const navigate = useNavigate();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showPayment, setShowPayment] = useState(false);
  const params = useParams();
  const dispatch = useDispatch();
  const [bus, setBus] = useState(null);
  const { user } = useSelector((state) => state.users);

  useEffect(() => {
    if (user?.isAdmin) {
      message.error("Admin cannot book tickets!");
      navigate("/admin/buses");
    }
  }, [user, navigate]);

  const getBus = useCallback(async () => {
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.get(`/api/buses/${params.id}`);
      dispatch(HideLoading());
      if (response.data.success) setBus(response.data.data);
      else message.error(response.data.message);
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.message);
    }
  }, [dispatch, params.id]);

  useEffect(() => { getBus(); }, [getBus]);

  const hasCategories = bus?.seatCategories?.length > 0;

  const totalPrice = hasCategories
    ? selectedSeats.reduce((total, s) => {
        const cat = bus.seatCategories.find((c) => c.type === s.catType);
        return total + (cat ? cat.price : 0);
      }, 0)
    : (bus?.price || 0) * selectedSeats.length;

  const selectedByCat = hasCategories
    ? selectedSeats.reduce((acc, s) => {
        if (!acc[s.catType]) acc[s.catType] = [];
        acc[s.catType].push(s.seatNumber);
        return acc;
      }, {})
    : null;

  const totalAvailable = hasCategories
    ? bus.seatCategories.reduce((s, c) => s + c.capacity - (c.seatsBooked?.length || 0), 0)
    : bus ? bus.capacity - (bus.seatsBooked?.length || 0) : 0;

  // ── Called after Razorpay payment verified ───────────────────
  const handlePaymentSuccess = async (transactionId) => {
    try {
      dispatch(ShowLoading());

      const payload = hasCategories
        ? {
            bus: bus._id,
            seats: selectedSeats.map((s) => s.seatNumber),
            selectedSeatsDetail: selectedSeats,
            transactionId,
            totalPrice,
          }
        : {
            bus: bus._id,
            seats: selectedSeats,
            transactionId,
          };

      const response = await axiosInstance.post(
        `/api/bookings/book-seat/${localStorage.getItem("user_id")}`,
        payload
      );

      dispatch(HideLoading());

      if (response.data.success) {
        setShowPayment(false);
        message.success("🎉 Booking confirmed! Check your email.");
        navigate("/bookings");
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <>
      <Helmet><title>RideX — Book Now</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a] p-4">
        {bus && (
          <div className="flex flex-col lg:flex-row gap-4">

            {/* ── LEFT ── */}
            <div className="flex flex-col gap-4 lg:w-96">

              {/* Bus Info */}
              <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center flex-shrink-0">
                    <i className="ti ti-bus text-blue-400 text-xl" />
                  </div>
                  <div>
                    <div className="text-white font-black text-lg">{bus.name}</div>
                    <div className="text-[#444] text-xs">Bus #{bus.busNumber}</div>
                    {bus.busType && (
                      <div className="text-blue-400 text-[10px] font-semibold mt-0.5">{bus.busType}</div>
                    )}
                  </div>
                </div>

                {/* Route */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-center">
                    <div className="text-white font-bold">{moment(bus.departure, "HH:mm").format("hh:mm A")}</div>
                    <div className="text-[#555] text-xs mt-0.5">{bus.from}</div>
                  </div>
                  <div className="flex-1 flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <div className="flex-1 h-px bg-[#1c1c1c]" />
                    <i className="ti ti-bus text-[#333] text-xs" />
                    <div className="flex-1 h-px bg-[#1c1c1c]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#333]" />
                  </div>
                  <div className="text-center">
                    <div className="text-white font-bold">{moment(bus.arrival, "HH:mm").format("hh:mm A")}</div>
                    <div className="text-[#555] text-xs mt-0.5">{bus.to}</div>
                  </div>
                </div>

                <div className="border-t border-[#1c1c1c] pt-4 grid grid-cols-2 gap-3">
                  <div className="bg-[#0f0f0f] rounded-xl p-3">
                    <div className="text-[#444] text-[10px] uppercase tracking-widest mb-1">Journey date</div>
                    <div className="text-white text-sm font-semibold">
                      {moment(bus.journeyDate).format("DD MMM YYYY")}
                    </div>
                  </div>
                  <div className="bg-[#0f0f0f] rounded-xl p-3">
                    <div className="text-[#444] text-[10px] uppercase tracking-widest mb-1">Seats available</div>
                    <div className={`text-sm font-bold ${totalAvailable <= 5 ? "text-red-400" : "text-green-400"}`}>
                      {totalAvailable} seats
                    </div>
                  </div>
                </div>

                {/* Seat categories */}
                {hasCategories && (
                  <div className="mt-4 pt-4 border-t border-[#1c1c1c]">
                    <div className="text-[#444] text-[10px] uppercase tracking-widest mb-2">Seat types & prices</div>
                    <div className="flex flex-col gap-2">
                      {bus.seatCategories.map((cat) => (
                        <div key={cat.type} className="flex items-center justify-between bg-[#0f0f0f] rounded-lg px-3 py-2">
                          <div className="flex items-center gap-2">
                            <i className={`ti ${cat.type.toLowerCase().includes("sleeper") ? "ti-bed" : "ti-armchair"} text-blue-400 text-sm`} />
                            <span className="text-[#aaa] text-xs">{cat.type}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[#444] text-xs">{cat.capacity - (cat.seatsBooked?.length || 0)} left</span>
                            <span className="text-blue-400 text-xs font-bold">₹{cat.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Amenities */}
                {bus.amenities?.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-[#1c1c1c]">
                    <div className="text-[#444] text-[10px] uppercase tracking-widest mb-2">Amenities</div>
                    <div className="flex flex-wrap gap-1.5">
                      {bus.amenities.map((a) => (
                        <span key={a} className="bg-[#1a1a1a] border border-[#222] text-[#666] text-[10px] px-2 py-0.5 rounded-full">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Booking Summary */}
              <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5">
                <div className="text-[#555] text-xs uppercase tracking-widest mb-4">Booking summary</div>

                {selectedSeats.length === 0 ? (
                  <div className="flex flex-col items-center py-6 gap-2">
                    <i className="ti ti-armchair text-[#333] text-3xl" />
                    <div className="text-[#444] text-sm">No seats selected yet</div>
                    <div className="text-[#333] text-xs">Select seats from the map</div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {hasCategories && selectedByCat ? (
                      Object.entries(selectedByCat).map(([catType, seats]) => {
                        const cat = bus.seatCategories.find((c) => c.type === catType);
                        return (
                          <div key={catType} className="bg-[#0f0f0f] border border-[#1c1c1c] rounded-xl p-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-white text-xs font-bold">{catType}</span>
                              <span className="text-blue-400 text-xs font-bold">₹{cat?.price}/seat</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex flex-wrap gap-1">
                                {seats.sort((a, b) => a - b).map((seat) => (
                                  <span key={seat} className="bg-blue-950 text-blue-400 text-[10px] px-1.5 py-0.5 rounded font-semibold border border-blue-900">
                                    {seat}
                                  </span>
                                ))}
                              </div>
                              <span className="text-[#555] text-xs">
                                x{seats.length} = <span className="text-white font-bold">₹{(cat?.price || 0) * seats.length}</span>
                              </span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-[#555] text-sm">Selected seats</span>
                          <div className="flex flex-wrap gap-1 justify-end">
                            {selectedSeats.map((seat) => (
                              <span key={seat} className="bg-blue-950 text-blue-400 text-xs px-2 py-0.5 rounded-md font-semibold">{seat}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#555] text-sm">Price per seat</span>
                          <span className="text-white text-sm">₹{bus.price}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#555] text-sm">Count</span>
                          <span className="text-white text-sm">x{selectedSeats.length}</span>
                        </div>
                      </>
                    )}
                    <div className="border-t border-[#1c1c1c] pt-3 flex justify-between items-center">
                      <span className="text-white font-bold">Total</span>
                      <span className="text-blue-400 font-black text-xl">₹{totalPrice}</span>
                    </div>
                  </div>
                )}

                {/* Pay button */}
                <div className="mt-4">
                  <button
                    disabled={selectedSeats.length === 0}
                    onClick={() => setShowPayment(true)}
                    className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                      selectedSeats.length === 0
                        ? "bg-[#1a1a1a] text-[#333] cursor-not-allowed border border-[#222]"
                        : "bg-blue-600 hover:bg-blue-500 active:scale-95 text-white cursor-pointer"
                    }`}
                  >
                    <i className="ti ti-credit-card text-base" />
                    {selectedSeats.length === 0 ? "Select seats to continue" : `Pay ₹${totalPrice}`}
                  </button>
                </div>

                {selectedSeats.length > 0 && (
                  <div className="flex items-center justify-center gap-1.5 mt-3">
                    <i className="ti ti-shield-check text-[#333] text-xs" />
                    <span className="text-[#333] text-xs">Secured by Razorpay</span>
                  </div>
                )}
              </div>
            </div>

            {/* ── RIGHT — Seat Map ── */}
            <div className="flex-1 bg-[#111] border border-[#1c1c1c] rounded-2xl p-5">
              <div className="text-[#555] text-xs uppercase tracking-widest mb-4">Select your seats</div>
              <SeatSelection
                selectedSeats={selectedSeats}
                setSelectedSeats={setSelectedSeats}
                bus={bus}
              />
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <PaymentModal
        open={showPayment}
        bus={bus}
        selectedSeats={selectedSeats}
        totalPrice={totalPrice}
        onSuccess={handlePaymentSuccess}
        onClose={() => setShowPayment(false)}
      />
    </>
  );
}

export default BookNow;