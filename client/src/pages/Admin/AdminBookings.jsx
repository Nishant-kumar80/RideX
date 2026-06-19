import React, { useEffect, useState, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import { axiosInstance } from "../../helpers/axiosInstance";
import { message, Modal } from "antd";
import { HideLoading, ShowLoading } from "../../redux/alertsSlice";
import moment from "moment";
import { Helmet } from "react-helmet-async";
import { QRCode } from "react-qr-code";
import { useReactToPrint } from "react-to-print";
import logo from "../../assets/img/logo.png";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showTicket, setShowTicket] = useState(false);
  const dispatch = useDispatch();
  const componentRef = useRef();

  const getBookings = useCallback(async () => {
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.get(`/api/bookings/get-all-bookings`);
      dispatch(HideLoading());
      if (response.data.success) {
        const valid = response.data.data.filter(b => b.bus !== null && b.user !== null);
        setBookings(valid);
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.message);
    }
  }, [dispatch]);

  useEffect(() => { getBookings(); }, [getBookings]);

  // ✅ Correct price
  const getBookingPrice = (booking) => {
    if (booking.totalPrice && booking.totalPrice > 0) return booking.totalPrice;
    return (booking.bus?.price || 0) * (booking.seats?.length || 0);
  };

  const totalRevenue = bookings.reduce((acc, b) => acc + getBookingPrice(b), 0);

  const handlePrint = useReactToPrint({ contentRef: componentRef });

  const getStatusStyle = (status) => {
    if (status === "Completed") return "bg-[#1a1a1a] text-[#555] border-[#222]";
    if (status === "Running") return "bg-green-950 text-green-400 border-green-900";
    return "bg-blue-950 text-blue-400 border-blue-900";
  };

  return (
    <>
      <Helmet><title>RideX — Admin Bookings</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a] p-5">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-white font-black text-2xl">All Bookings</h1>
            <p className="text-[#444] text-sm mt-1">{bookings.length} total bookings</p>
          </div>
          {/* ✅ Total revenue shown in header */}
          <div className="bg-green-950/30 border border-green-900/30 rounded-xl px-4 py-2.5 text-right">
            <div className="text-[#444] text-[10px] uppercase tracking-widest">Total Revenue</div>
            <div className="text-green-400 font-black text-xl">₹{totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl overflow-hidden">

          {/* Header Row */}
          <div className="grid px-5 py-3 border-b border-[#1c1c1c]"
            style={{ gridTemplateColumns: "2fr 1.5fr 1fr 1fr 1.5fr 1fr 1fr" }}>
            {["Bus / Route", "Passenger", "Bus No.", "Journey Date", "Seats & Category", "Amount", "Action"].map((h) => (
              <div key={h} className="text-[#444] text-[10px] uppercase tracking-widest font-semibold">{h}</div>
            ))}
          </div>

          {/* Empty State */}
          {bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-12 h-12 bg-[#161616] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
                <i className="ti ti-ticket-off text-[#333] text-2xl" />
              </div>
              <div className="text-[#444] text-sm">No bookings found</div>
            </div>
          ) : (
            bookings.map((booking, index) => {
              const price = getBookingPrice(booking);
              const hasCategories = booking.selectedSeatsDetail?.length > 0;
              return (
                <div key={booking._id}
                  className={`grid px-5 py-4 items-center hover:bg-[#161616] transition-colors ${index !== bookings.length - 1 ? "border-b border-[#1c1c1c]" : ""}`}
                  style={{ gridTemplateColumns: "2fr 1.5fr 1fr 1fr 1.5fr 1fr 1fr" }}>

                  {/* Bus + Route */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-950 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i className="ti ti-bus text-blue-400 text-sm" />
                    </div>
                    <div>
                      <div className="text-white text-sm font-semibold">{booking.bus?.name || "—"}</div>
                      <div className="text-[#444] text-[10px]">{booking.bus?.from} → {booking.bus?.to}</div>
                      {/* ✅ Bus status badge */}
                      <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border mt-0.5 inline-block ${getStatusStyle(booking.bus?.status)}`}>
                        {booking.bus?.status === "Yet to start" ? "Upcoming" : booking.bus?.status || "—"}
                      </span>
                    </div>
                  </div>

                  {/* Passenger */}
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-[#1a1a1a] border border-[#222] rounded-full flex items-center justify-center text-[10px] text-[#888] font-bold flex-shrink-0">
                      {booking.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-[#ccc] text-sm">{booking.user?.name}</div>
                      <div className="text-[#444] text-[10px]">{booking.user?.email}</div>
                    </div>
                  </div>

                  {/* Bus Number */}
                  <div className="text-[#888] text-sm">#{booking.bus?.busNumber || "—"}</div>

                  {/* Journey Date */}
                  <div>
                    <div className="text-[#888] text-sm">
                      {booking.bus?.journeyDate ? moment(booking.bus.journeyDate).format("DD MMM YYYY") : "—"}
                    </div>
                    <div className="text-[#444] text-[10px]">
                      {booking.bus?.departure ? moment(booking.bus.departure, "HH:mm").format("hh:mm A") : ""}
                    </div>
                  </div>

                  {/* ✅ Seats grouped by category */}
                  <div>
                    {hasCategories ? (
                      <div className="flex flex-col gap-0.5">
                        {Object.entries(
                          booking.selectedSeatsDetail.reduce((acc, s) => {
                            if (!acc[s.catType]) acc[s.catType] = [];
                            acc[s.catType].push(s.seatNumber);
                            return acc;
                          }, {})
                        ).map(([catType, seats]) => (
                          <div key={catType} className="flex items-center gap-1">
                            <span className="text-[#444] text-[9px]">{catType}:</span>
                            <div className="flex gap-0.5 flex-wrap">
                              {seats.map(s => (
                                <span key={s} className="bg-blue-950 text-blue-400 text-[9px] px-1 py-0.5 rounded border border-blue-900 font-semibold">{s}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {booking.seats?.map((seat) => (
                          <span key={seat} className="bg-blue-950 text-blue-400 text-[10px] px-1.5 py-0.5 rounded border border-blue-900 font-semibold">{seat}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ✅ Correct amount */}
                  <div>
                    <div className="text-blue-400 font-black text-base">₹{price}</div>
                    <div className="text-[#444] text-[10px]">{booking.seats?.length} seat{booking.seats?.length !== 1 ? "s" : ""}</div>
                  </div>

                  {/* ✅ View Ticket */}
                  <div>
                    <button
                      onClick={() => { setSelectedBooking(booking); setShowTicket(true); }}
                      className="w-8 h-8 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center text-[#555] hover:text-blue-400 hover:border-blue-900 hover:bg-blue-950 transition-all"
                      title="View Ticket"
                    >
                      <i className="ti ti-printer text-sm" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ✅ Ticket Modal */}
      {showTicket && selectedBooking && (
        <Modal
          width={520}
          title="Booking Ticket"
          open={showTicket}
          onCancel={() => { setShowTicket(false); setSelectedBooking(null); }}
          okText={<span className="flex items-center gap-1"><i className="ti ti-printer" /> Print</span>}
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
                <div className="text-white font-bold">{selectedBooking?.user?.name}</div>
                <div className="text-blue-200 text-xs">{selectedBooking?.bus?.busType || selectedBooking?.bus?.name}</div>
              </div>
            </div>

            {/* Route */}
            <div className="px-6 py-4 flex items-center gap-4 border-b border-dashed border-gray-200">
              <div className="text-center">
                <div className="text-blue-600 font-black text-xl">{selectedBooking?.bus?.from}</div>
                <div className="text-gray-400 text-xs mt-1">
                  {selectedBooking?.bus?.departure ? moment(selectedBooking.bus.departure, "HH:mm").format("hh:mm A") : "—"}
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
                <div className="text-gray-800 font-black text-xl">{selectedBooking?.bus?.to}</div>
                <div className="text-gray-400 text-xs mt-1">
                  {selectedBooking?.bus?.arrival ? moment(selectedBooking.bus.arrival, "HH:mm").format("hh:mm A") : "—"}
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
                  const cat = selectedBooking?.bus?.seatCategories?.find(c => c.type === catType);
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
                    {selectedBooking?.bus?.name} #{selectedBooking?.bus?.busNumber}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Journey Date</div>
                  <div className="text-gray-800 font-semibold text-sm mt-0.5">
                    {selectedBooking?.bus?.journeyDate ? moment(selectedBooking.bus.journeyDate).format("DD MMM YYYY") : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Total Price</div>
                  {/* ✅ Correct price */}
                  <div className="text-blue-600 font-black text-xl mt-0.5">
                    ₹{getBookingPrice(selectedBooking)}
                  </div>
                </div>
              </div>
              <QRCode
                value={JSON.stringify({
                  Passenger: selectedBooking?.user?.name,
                  Bus: selectedBooking?.bus?.name,
                  From: selectedBooking?.bus?.from,
                  To: selectedBooking?.bus?.to,
                  Date: selectedBooking?.bus?.journeyDate,
                  Seats: selectedBooking?.seats?.toString(),
                  Price: `₹${getBookingPrice(selectedBooking)}`,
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

export default AdminBookings;