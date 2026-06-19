import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { axiosInstance } from "../helpers/axiosInstance";
import { message, Modal } from "antd";
import { HideLoading, ShowLoading } from "../redux/alertsSlice";
import moment from "moment";
import { useReactToPrint } from "react-to-print";
import { QRCode } from "react-qr-code";
import { Helmet } from "react-helmet-async";
import logo from "../assets/img/logo.png";

const TABS = ["All", "Upcoming", "Completed", "Cancelled"];

function BookingHistory() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.users);
  const [bookings, setBookings] = useState([]);
  const [cancelledBookings, setCancelledBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [expandedId, setExpandedId] = useState(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const componentRef = useRef();

  const getBookings = useCallback(async () => {
    try {
      dispatch(ShowLoading());
      const userId = localStorage.getItem("user_id") || user?._id;
      if (!userId) {
        dispatch(HideLoading());
        message.error("User not found — please login again");
        return;
      }
      const response = await axiosInstance.get(`/api/bookings/${userId}`);
      dispatch(HideLoading());
      if (response.data.success) {
        const mapped = response.data.data
          .filter((b) => b.user !== null)
          .map((b) => ({
            ...b,
            key: b._id,
            _id: b._id,
            bus_id: b.bus?._id || null,
            user_id: b.user._id,
            userName: b.user.name,
            departure: b.bus?.departure || null,
            arrival: b.bus?.arrival || null,
            from: b.bus?.from || "—",
            to: b.bus?.to || "—",
            busName: b.bus?.name || "Deleted Bus",
            busNumber: b.bus?.busNumber || "—",
            busPrice: b.bus?.price || 0,
            busType: b.bus?.busType || "",
            journeyDate: b.bus?.journeyDate || null,
            status: b.bus?.status || "Yet to start",
            seatCategories: b.bus?.seatCategories || [],
            // ✅ from booking model directly
            totalPrice: b.totalPrice || 0,
            selectedSeatsDetail: b.selectedSeatsDetail || [],
          }));
        setBookings(mapped);
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.response?.data?.message || error.message);
    }
  }, [dispatch, user]);

  useEffect(() => { getBookings(); }, [getBookings]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("cancelledBookings") || "[]");
    setCancelledBookings(stored);
  }, []);

  // ✅ Always use totalPrice if available
  const getDisplayPrice = (booking) => {
    if (booking.totalPrice && booking.totalPrice > 0) return booking.totalPrice;
    if (booking.busPrice) return booking.busPrice * (booking.seats?.length || 0);
    return 0;
  };

  const handleCancel = async (booking) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      setCancellingId(booking._id);
      dispatch(ShowLoading());
      const response = await axiosInstance.delete(
        `/api/bookings/${booking._id}/${booking.user_id}/${booking.bus_id}`
      );
      dispatch(HideLoading());
      setCancellingId(null);
      if (response.data.success) {
        const cancelledRecord = { ...booking, cancelledAt: new Date().toISOString() };
        const existing = JSON.parse(localStorage.getItem("cancelledBookings") || "[]");
        if (!existing.find((b) => b._id === booking._id)) {
          const updated = [cancelledRecord, ...existing];
          localStorage.setItem("cancelledBookings", JSON.stringify(updated));
          setCancelledBookings(updated);
        }
        message.success("Booking cancelled successfully");
        getBookings();
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      setCancellingId(null);
      message.error(error.response?.data?.message || error.message);
    }
  };

  const handlePrint = useReactToPrint({ contentRef: componentRef });

  // ✅ Correct total spent using totalPrice
  const totalSpent = bookings.reduce((acc, b) => acc + getDisplayPrice(b), 0);
  const upcomingCount = bookings.filter((b) => b.status === "Yet to start").length;

  const filteredBookings = useMemo(() => {
    if (activeTab === "Upcoming") return bookings.filter((b) => b.status === "Yet to start");
    if (activeTab === "Completed") return bookings.filter((b) => b.status === "Completed");
    if (activeTab === "Cancelled") return cancelledBookings;
    return bookings;
  }, [activeTab, bookings, cancelledBookings]);

  const isUpcoming = (b) => b.status === "Yet to start";

  const StatusBadge = ({ status }) => {
    const styles = {
      "Yet to start": "bg-blue-950 text-blue-400 border-blue-900",
      "Running": "bg-green-950 text-green-400 border-green-900",
      "Completed": "bg-[#1a1a1a] text-[#555] border-[#222]",
    };
    const labels = { "Yet to start": "Upcoming", "Running": "Running", "Completed": "Completed" };
    return (
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${styles[status] || "bg-[#1a1a1a] text-[#555] border-[#222]"}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <>
      <Helmet><title>RideX — Booking History</title></Helmet>

      <div className="max-w-4xl mx-auto py-2">

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 bg-[#111] border border-[#1c1c1c] rounded-xl flex items-center justify-center">
              <i className="ti ti-history text-blue-400 text-lg" />
            </div>
            <div>
              <h1 className="text-white font-black text-xl">Booking History</h1>
              <p className="text-[#444] text-xs">All your trips in one place</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Trips", value: bookings.length, icon: "ti-route", color: "text-blue-400", bg: "bg-blue-950/40 border-blue-900/40" },
            { label: "Upcoming", value: upcomingCount, icon: "ti-clock", color: "text-yellow-400", bg: "bg-yellow-950/30 border-yellow-900/30" },
            { label: "Total Spent", value: `₹${totalSpent}`, icon: "ti-coin", color: "text-green-400", bg: "bg-green-950/30 border-green-900/30" },
            { label: "Cancelled", value: cancelledBookings.length, icon: "ti-x", color: "text-red-400", bg: "bg-red-950/30 border-red-900/30" },
          ].map((stat, i) => (
            <div key={i} className={`rounded-xl border p-4 ${stat.bg}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#444] text-[10px] uppercase tracking-widest">{stat.label}</span>
                <i className={`ti ${stat.icon} ${stat.color} text-sm`} />
              </div>
              <div className={`${stat.color} font-black text-xl`}>{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 bg-[#111] border border-[#1c1c1c] rounded-xl p-1">
          {TABS.map((tab) => {
            const count =
              tab === "All" ? bookings.length
              : tab === "Upcoming" ? bookings.filter(b => b.status === "Yet to start").length
              : tab === "Completed" ? bookings.filter(b => b.status === "Completed").length
              : cancelledBookings.length;
            return (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === tab ? "bg-blue-600 text-white shadow" : "text-[#555] hover:text-[#888] hover:bg-[#1a1a1a]"
                }`}>
                {tab}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab ? "bg-blue-500 text-white" : "bg-[#1a1a1a] text-[#444]"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cards */}
        {filteredBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-14 h-14 bg-[#111] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
              <i className="ti ti-ticket-off text-[#333] text-2xl" />
            </div>
            <div className="text-[#444] text-sm font-medium">No {activeTab.toLowerCase()} trips</div>
            <div className="text-[#333] text-xs">
              {activeTab === "Cancelled" ? "You haven't cancelled any bookings" : "Book a bus to see it here"}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredBookings.map((booking) => {
              const isCancelled = activeTab === "Cancelled";
              const isExpanded = expandedId === booking._id;
              const canCancel = isUpcoming(booking) && !isCancelled;
              const hasCategories = booking.selectedSeatsDetail?.length > 0;
              const displayPrice = getDisplayPrice(booking);

              return (
                <div key={booking._id}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isCancelled ? "bg-[#0f0a0a] border-red-950/50" : "bg-[#111] border-[#1c1c1c] hover:border-[#2a2a2a]"
                  }`}>

                  {isCancelled && (
                    <div className="bg-red-950/40 border-b border-red-900/30 px-4 py-1.5 flex items-center gap-2">
                      <i className="ti ti-x text-red-400 text-xs" />
                      <span className="text-red-400 text-[11px] font-semibold">
                        Cancelled {booking.cancelledAt ? `· ${moment(booking.cancelledAt).format("DD MMM YYYY, hh:mm A")}` : ""}
                      </span>
                    </div>
                  )}

                  <div className="p-4 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : booking._id)}>
                    <div className="flex flex-col md:flex-row md:items-center gap-4">

                      {/* Bus info */}
                      <div className="flex items-center gap-3 md:w-40">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isCancelled ? "bg-red-950/40" : "bg-blue-950"}`}>
                          <i className={`ti ti-bus text-xl ${isCancelled ? "text-red-400" : "text-blue-400"}`} />
                        </div>
                        <div>
                          <div className={`font-bold text-sm ${isCancelled ? "text-[#555] line-through" : "text-white"}`}>
                            {booking.busName}
                          </div>
                          <div className="text-[#444] text-[10px]">#{booking.busNumber}</div>
                          {/* ✅ Show bus type */}
                          {booking.busType && !isCancelled && (
                            <div className="text-blue-400 text-[9px] font-semibold">{booking.busType}</div>
                          )}
                          {!isCancelled && <StatusBadge status={booking.status} />}
                        </div>
                      </div>

                      <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

                      {/* Route */}
                      <div className="flex items-center gap-3 flex-1">
                        <div className="text-center">
                          <div className={`font-bold text-sm ${isCancelled ? "text-[#555]" : "text-white"}`}>
                            {booking.departure ? moment(booking.departure, "HH:mm").format("hh:mm A") : "—"}
                          </div>
                          <div className={`text-xs ${isCancelled ? "text-[#333]" : "text-[#555]"}`}>{booking.from}</div>
                        </div>
                        <div className="flex-1 flex items-center gap-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${isCancelled ? "bg-red-900" : "bg-blue-500"}`} />
                          <div className="flex-1 h-px bg-[#1c1c1c]" />
                          <i className={`ti ti-bus text-xs ${isCancelled ? "text-red-900" : "text-[#333]"}`} />
                          <div className="flex-1 h-px bg-[#1c1c1c]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-[#333]" />
                        </div>
                        <div className="text-center">
                          <div className={`font-bold text-sm ${isCancelled ? "text-[#555]" : "text-white"}`}>
                            {booking.arrival ? moment(booking.arrival, "HH:mm").format("hh:mm A") : "—"}
                          </div>
                          <div className={`text-xs ${isCancelled ? "text-[#333]" : "text-[#555]"}`}>{booking.to}</div>
                        </div>
                      </div>

                      <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

                      {/* Date */}
                      <div className="md:w-24">
                        <div className="text-[#444] text-[10px] uppercase tracking-widest">Date</div>
                        <div className={`text-xs font-semibold mt-0.5 ${isCancelled ? "text-[#444]" : "text-white"}`}>
                          {booking.journeyDate ? moment(booking.journeyDate).format("DD MMM YYYY") : "—"}
                        </div>
                      </div>

                      <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

                      {/* ✅ Correct price + actions */}
                      <div className="flex items-center justify-between md:flex-col md:items-end gap-2 md:w-24">
                        <div className={`font-black text-lg ${isCancelled ? "text-[#444] line-through" : "text-blue-400"}`}>
                          ₹{displayPrice}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all ${isExpanded ? "bg-blue-950 border-blue-900 text-blue-400" : "bg-[#161616] border-[#222] text-[#555] hover:text-[#888]"}`}>
                            <i className={`ti ti-chevron-${isExpanded ? "up" : "down"} text-xs`} />
                          </div>
                          {!isCancelled && (
                            <button
                              onClick={(e) => { e.stopPropagation(); setSelectedBooking(booking); setShowPrintModal(true); }}
                              className="w-7 h-7 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center text-[#555] hover:text-blue-400 hover:border-blue-900 hover:bg-blue-950 transition-all"
                            >
                              <i className="ti ti-printer text-xs" />
                            </button>
                          )}
                          {canCancel && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleCancel(booking); }}
                              disabled={cancellingId === booking._id}
                              className="w-7 h-7 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center text-[#555] hover:text-red-400 hover:border-red-900 hover:bg-red-950 transition-all disabled:opacity-50"
                            >
                              <i className={`ti ${cancellingId === booking._id ? "ti-loader-2 animate-spin" : "ti-x"} text-xs`} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ✅ Expanded — shows categories */}
                  {isExpanded && (
                    <div className="border-t border-[#1c1c1c] px-4 py-4 bg-[#0d0d0d]">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                        {[
                          { label: "Booking ID", value: `#${booking._id.slice(-8).toUpperCase()}` },
                          { label: "Total Price", value: `₹${displayPrice}` },
                          { label: "Seats Count", value: booking.seats?.length },
                          { label: "Status", value: isCancelled ? "Cancelled" : booking.status },
                        ].map((item, i) => (
                          <div key={i} className="bg-[#111] border border-[#1c1c1c] rounded-xl p-3">
                            <div className="text-[#444] text-[10px] uppercase tracking-widest mb-1">{item.label}</div>
                            <div className={`text-sm font-semibold ${isCancelled && item.label === "Status" ? "text-red-400" : "text-[#e5e5e5]"}`}>
                              {item.value}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* ✅ Seat categories breakdown */}
                      {hasCategories ? (
                        <div>
                          <div className="text-[#444] text-[10px] uppercase tracking-widest mb-2">Seat Breakdown by Category</div>
                          <div className="flex flex-col gap-2">
                            {Object.entries(
                              booking.selectedSeatsDetail.reduce((acc, s) => {
                                if (!acc[s.catType]) acc[s.catType] = [];
                                acc[s.catType].push(s.seatNumber);
                                return acc;
                              }, {})
                            ).map(([catType, seats]) => {
                              const cat = booking.seatCategories?.find((c) => c.type === catType);
                              return (
                                <div key={catType} className="bg-[#111] border border-[#1c1c1c] rounded-xl p-3 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 bg-blue-950 border border-blue-900 rounded-lg flex items-center justify-center">
                                      <i className={`ti ${catType.toLowerCase().includes("sleeper") ? "ti-bed" : "ti-armchair"} text-blue-400 text-xs`} />
                                    </div>
                                    <div>
                                      <div className="text-white text-xs font-bold">{catType}</div>
                                      <div className="flex flex-wrap gap-1 mt-0.5">
                                        {seats.sort((a, b) => a - b).map((seat) => (
                                          <span key={seat} className={`text-[10px] font-bold px-2 py-0.5 rounded border ${isCancelled ? "bg-red-950/20 text-red-400 border-red-900/30" : "bg-blue-950 text-blue-400 border-blue-900"}`}>
                                            {seat}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-blue-400 text-xs font-bold">₹{cat?.price || 0}/seat</div>
                                    <div className="text-[#555] text-[10px]">x{seats.length} = ₹{(cat?.price || 0) * seats.length}</div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="text-[#444] text-[10px] uppercase tracking-widest mb-2">Booked Seats</div>
                          <div className="flex flex-wrap gap-2">
                            {booking.seats?.map((seat) => (
                              <span key={seat} className={`text-xs font-bold px-3 py-1 rounded-lg border ${isCancelled ? "bg-red-950/20 text-red-400 border-red-900/30" : "bg-blue-950 text-blue-400 border-blue-900"}`}>
                                Seat {seat}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Print Modal ── */}
      {showPrintModal && selectedBooking && (
        <Modal
          width={520}
          title={<span className="text-white">Your Ticket</span>}
          open={showPrintModal}
          onCancel={() => { setShowPrintModal(false); setSelectedBooking(null); }}
          okText={<span className="flex items-center gap-1"><i className="ti ti-printer" /> Print Ticket</span>}
          onOk={handlePrint}
          okButtonProps={{ style: { background: "#2563eb", borderColor: "#2563eb" } }}
        >
          <div ref={componentRef} className="bg-white rounded-2xl overflow-hidden shadow-xl">

            {/* Header */}
            <div className="bg-blue-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={logo} alt="RideX" className="w-8 h-8 rounded-full bg-white p-0.5" />
                <div>
                  <div className="text-white font-black text-lg">RideX</div>
                  <div className="text-blue-200 text-xs">Bus Ticket</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-bold">{selectedBooking?.userName}</div>
                {/* ✅ Show bus type */}
                <div className="text-blue-200 text-xs">{selectedBooking?.busType || selectedBooking?.busName}</div>
              </div>
            </div>

            {/* Route */}
            <div className="px-6 py-4 flex items-center gap-4 border-b border-dashed border-gray-200">
              <div className="text-center">
                <div className="text-blue-600 font-black text-xl">{selectedBooking?.from}</div>
                <div className="text-gray-400 text-xs mt-1">
                  {selectedBooking?.departure ? moment(selectedBooking.departure, "HH:mm").format("hh:mm A") : "—"}
                </div>
              </div>
              <div className="flex-1 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-600" />
                <div className="flex-1 border-t-2 border-dashed border-gray-300" />
                <i className="ti ti-bus text-blue-400 text-lg" />
                <div className="flex-1 border-t-2 border-dashed border-gray-300" />
                <div className="w-2 h-2 rounded-full bg-gray-400" />
              </div>
              <div className="text-center">
                <div className="text-gray-800 font-black text-xl">{selectedBooking?.to}</div>
                <div className="text-gray-400 text-xs mt-1">
                  {selectedBooking?.arrival ? moment(selectedBooking.arrival, "HH:mm").format("hh:mm A") : "—"}
                </div>
              </div>
            </div>

            {/* ✅ Seat categories on ticket */}
            {selectedBooking?.selectedSeatsDetail?.length > 0 ? (
              <div className="px-6 py-4 border-b border-dashed border-gray-200">
                <div className="text-gray-400 text-xs uppercase tracking-widest mb-2">Seat Details</div>
                {Object.entries(
                  selectedBooking.selectedSeatsDetail.reduce((acc, s) => {
                    if (!acc[s.catType]) acc[s.catType] = [];
                    acc[s.catType].push(s.seatNumber);
                    return acc;
                  }, {})
                ).map(([catType, seats]) => {
                  const cat = selectedBooking.seatCategories?.find((c) => c.type === catType);
                  return (
                    <div key={catType} className="flex items-center justify-between mb-2 last:mb-0">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-50 rounded-md flex items-center justify-center">
                          <i className={`ti ${catType.toLowerCase().includes("sleeper") ? "ti-bed" : "ti-armchair"} text-blue-600 text-xs`} />
                        </div>
                        <div>
                          <div className="text-gray-800 text-xs font-bold">{catType}</div>
                          <div className="text-gray-400 text-[10px]">Seats: {seats.sort((a, b) => a - b).join(", ")}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-blue-600 text-xs font-bold">₹{cat?.price || 0}/seat</div>
                        <div className="text-gray-400 text-[10px]">x{seats.length} = ₹{(cat?.price || 0) * seats.length}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="px-6 py-4 border-b border-dashed border-gray-200">
                <div className="text-gray-400 text-xs uppercase tracking-widest mb-1">Seats</div>
                <div className="text-gray-800 font-semibold text-sm">{selectedBooking?.seats?.join(", ")}</div>
              </div>
            )}

            {/* Details + QR */}
            <div className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Bus</div>
                  <div className="text-gray-800 font-semibold text-sm mt-0.5">
                    {selectedBooking?.busName} #{selectedBooking?.busNumber}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Journey Date</div>
                  <div className="text-gray-800 font-semibold text-sm mt-0.5">
                    {selectedBooking?.journeyDate ? moment(selectedBooking.journeyDate).format("DD MMM YYYY") : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Total Price</div>
                  {/* ✅ Correct price on ticket */}
                  <div className="text-blue-600 font-black text-xl mt-0.5">
                    ₹{getDisplayPrice(selectedBooking)}
                  </div>
                </div>
              </div>

              <QRCode
                value={JSON.stringify({
                  Name: selectedBooking?.userName,
                  Bus: selectedBooking?.busName,
                  From: selectedBooking?.from,
                  To: selectedBooking?.to,
                  Departure: selectedBooking?.departure ? moment(selectedBooking.departure, "HH:mm").format("hh:mm A") : "—",
                  Arrival: selectedBooking?.arrival ? moment(selectedBooking.arrival, "HH:mm").format("hh:mm A") : "—",
                  Date: selectedBooking?.journeyDate,
                  Seats: selectedBooking?.seats?.toString(),
                  Categories: selectedBooking?.selectedSeatsDetail?.length > 0
                    ? selectedBooking.selectedSeatsDetail.map((s) => `${s.catType}:${s.seatNumber}`).join(", ")
                    : "N/A",
                  Price: `₹${getDisplayPrice(selectedBooking)}`,
                })}
                size={120}
              />
            </div>

            <div className="bg-gray-50 px-6 py-3 text-center text-gray-400 text-xs border-t border-gray-100">
              Thank you for choosing RideX — Have a safe journey! 🚌
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default BookingHistory;