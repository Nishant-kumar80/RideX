import React, { useEffect, useRef, useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { axiosInstance } from "../helpers/axiosInstance";
import { message, Modal } from "antd";
import { HideLoading, ShowLoading } from "../redux/alertsSlice";
import moment from "moment";
import { useReactToPrint } from "react-to-print";
import logo from "../assets/img/logo.png";
import { Helmet } from "react-helmet-async";
import { QRCode } from "react-qr-code";

function Bookings() {
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [cancelling, setCancelling] = useState(false);
  const dispatch = useDispatch();
  const componentRef = useRef();

  const getBookings = useCallback(async () => {
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.get(
        `/api/bookings/${localStorage.getItem("user_id")}`, {}
      );
      dispatch(HideLoading());
      if (response.data.success) {
        const mappedData = response.data.data
          .filter((booking) => booking.bus !== null && booking.user !== null)
          .map((booking) => ({
            // ✅ bus data second so booking fields override
            ...booking.bus,
            ...booking,
            key: booking._id,
            _id: booking._id,
            bus_id: booking.bus._id,
            user_id: booking.user._id,
            user: booking.user.name,
            departure: booking.bus.departure,
            arrival: booking.bus.arrival,
            from: booking.bus.from,
            to: booking.bus.to,
            name: booking.bus.name,
            busNumber: booking.bus.busNumber,
            busPrice: booking.bus.price, // ✅ keep bus price separate
            journeyDate: booking.bus.journeyDate,
            busType: booking.bus.busType,
            seatCategories: booking.bus.seatCategories || [],
            // ✅ these come from booking model directly
            totalPrice: booking.totalPrice || 0,
            selectedSeatsDetail: booking.selectedSeatsDetail || [],
          }));
        setBookings(mappedData);
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.message);
    }
  }, [dispatch]);

  // ✅ Calculate correct display price
  const getDisplayPrice = (booking) => {
    if (booking.totalPrice && booking.totalPrice > 0) return booking.totalPrice;
    if (booking.busPrice) return booking.busPrice * booking.seats.length;
    return 0;
  };

  const confirmCancel = async () => {
    if (!bookingToCancel) return;
    try {
      setCancelling(true);
      dispatch(ShowLoading());
      const response = await axiosInstance.delete(
        `/api/bookings/${bookingToCancel._id}/${bookingToCancel.user_id}/${bookingToCancel.bus_id}`
      );
      dispatch(HideLoading());
      setCancelling(false);
      if (response.data.success) {
        const cancelledRecord = {
          ...bookingToCancel,
          cancelledAt: new Date().toISOString(),
        };
        const existing = JSON.parse(localStorage.getItem("cancelledBookings") || "[]");
        if (!existing.find((b) => b._id === bookingToCancel._id)) {
          localStorage.setItem("cancelledBookings", JSON.stringify([cancelledRecord, ...existing]));
        }
        message.success("Booking cancelled successfully");
        setShowCancelModal(false);
        setBookingToCancel(null);
        getBookings();
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      setCancelling(false);
      message.error(error.message);
    }
  };

  const handlePrint = useReactToPrint({ contentRef: componentRef });

  useEffect(() => { getBookings(); }, [getBookings]);

  return (
    <>
      <Helmet><title>RideX — My Bookings</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a] p-5">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-white font-black text-2xl">My Bookings</h1>
          <p className="text-[#444] text-sm mt-1">
            {bookings.length} booking{bookings.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Empty State */}
        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-14 h-14 bg-[#111] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
              <i className="ti ti-ticket-off text-[#333] text-2xl" />
            </div>
            <div className="text-[#444] text-sm font-medium">No bookings yet</div>
            <div className="text-[#333] text-xs">Book a bus to see it here</div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {bookings.map((booking) => {
              const displayPrice = getDisplayPrice(booking);
              const hasCategories = booking.selectedSeatsDetail?.length > 0;

              return (
                <div key={booking._id}
                  className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5 hover:border-[#2a2a2a] transition-all">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">

                    {/* Bus icon + name */}
                    <div className="flex items-center gap-3 md:w-44">
                      <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center flex-shrink-0">
                        <i className="ti ti-bus text-blue-400 text-xl" />
                      </div>
                      <div>
                        <div className="text-white font-bold text-sm">{booking.name}</div>
                        <div className="text-[#444] text-[10px]">#{booking.busNumber}</div>
                        {booking.busType && (
                          <div className="text-blue-400 text-[10px] font-semibold">{booking.busType}</div>
                        )}
                      </div>
                    </div>

                    <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

                    {/* Route */}
                    <div className="flex items-center gap-3 flex-1">
                      <div className="text-center">
                        <div className="text-white font-bold text-sm">
                          {moment(booking.departure, "HH:mm").format("hh:mm A")}
                        </div>
                        <div className="text-[#555] text-xs">{booking.from}</div>
                      </div>
                      <div className="flex-1 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <div className="flex-1 h-px bg-[#1c1c1c]" />
                        <i className="ti ti-bus text-[#333] text-xs" />
                        <div className="flex-1 h-px bg-[#1c1c1c]" />
                        <div className="w-1.5 h-1.5 rounded-full bg-[#333]" />
                      </div>
                      <div className="text-center">
                        <div className="text-white font-bold text-sm">
                          {moment(booking.arrival, "HH:mm").format("hh:mm A")}
                        </div>
                        <div className="text-[#555] text-xs">{booking.to}</div>
                      </div>
                    </div>

                    <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

                    {/* Date + Seats */}
                    <div className="flex gap-4 md:flex-col md:gap-1 md:w-32">
                      <div>
                        <div className="text-[#444] text-[10px] uppercase tracking-widest">Date</div>
                        <div className="text-white text-xs font-semibold mt-0.5">
                          {moment(booking.journeyDate).format("DD MMM YYYY")}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#444] text-[10px] uppercase tracking-widest">Seats</div>
                        {/* ✅ Show seats grouped by category */}
                        {hasCategories ? (
                          <div className="flex flex-col gap-0.5 mt-0.5">
                            {Object.entries(
                              booking.selectedSeatsDetail.reduce((acc, s) => {
                                if (!acc[s.catType]) acc[s.catType] = [];
                                acc[s.catType].push(s.seatNumber);
                                return acc;
                              }, {})
                            ).map(([catType, seats]) => (
                              <div key={catType} className="flex items-center gap-1 flex-wrap">
                                <span className="text-[#444] text-[9px]">{catType}:</span>
                                {seats.map((s) => (
                                  <span key={s} className="bg-blue-950 text-blue-400 text-[9px] px-1 py-0.5 rounded font-semibold">
                                    {s}
                                  </span>
                                ))}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {booking.seats.map((seat) => (
                              <span key={seat} className="bg-blue-950 text-blue-400 text-[10px] px-1.5 py-0.5 rounded font-semibold">
                                {seat}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="hidden md:block w-px h-10 bg-[#1c1c1c]" />

                    {/* Price + Actions */}
                    <div className="flex md:flex-col items-center md:items-end gap-3 md:gap-2 md:w-28">
                      {/* ✅ Correct price */}
                      <div className="text-blue-400 font-black text-lg">
                        ₹{displayPrice}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => { setSelectedBooking(booking); setShowPrintModal(true); }}
                          className="w-8 h-8 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center text-[#555] hover:text-blue-400 hover:border-blue-900 hover:bg-blue-950 transition-all"
                          title="View Ticket"
                        >
                          <i className="ti ti-printer text-sm" />
                        </button>
                        <button
                          onClick={() => { setBookingToCancel(booking); setShowCancelModal(true); }}
                          className="w-8 h-8 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center text-[#555] hover:text-red-400 hover:border-red-900 hover:bg-red-950 transition-all"
                          title="Cancel Booking"
                        >
                          <i className="ti ti-x text-sm" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── CANCEL MODAL ── */}
      {showCancelModal && bookingToCancel && (
        <Modal
          open={showCancelModal}
          onCancel={() => { setShowCancelModal(false); setBookingToCancel(null); }}
          footer={null}
          width={460}
          maskClosable={false}
          styles={{
            content: { background: "#111", border: "1px solid #1c1c1c", borderRadius: "16px", padding: "0" },
            header: { display: "none" },
            mask: { backdropFilter: "blur(4px)" },
          }}
        >
          <div className="bg-red-950/60 border-b border-red-900/40 px-6 py-4 rounded-t-2xl flex items-center gap-3">
            <div className="w-9 h-9 bg-red-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
              <i className="ti ti-alert-triangle text-red-400 text-lg" />
            </div>
            <div>
              <div className="text-red-400 font-bold text-base">Cancel Booking</div>
              <div className="text-red-500/60 text-xs">This action cannot be undone</div>
            </div>
          </div>

          <div className="px-6 py-5">
            <div className="bg-[#0f0f0f] border border-[#1c1c1c] rounded-xl p-4 mb-4">
              <div className="text-[#444] text-[10px] uppercase tracking-widest mb-3">Booking Details</div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 bg-blue-950 rounded-lg flex items-center justify-center flex-shrink-0">
                  <i className="ti ti-bus text-blue-400" />
                </div>
                <div>
                  <div className="text-white font-bold text-sm">{bookingToCancel.name}</div>
                  <div className="text-[#444] text-xs">#{bookingToCancel.busNumber}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <div className="text-center">
                  <div className="text-white font-bold text-sm">{moment(bookingToCancel.departure, "HH:mm").format("hh:mm A")}</div>
                  <div className="text-[#555] text-xs">{bookingToCancel.from}</div>
                </div>
                <div className="flex-1 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <div className="flex-1 h-px bg-[#222]" />
                  <i className="ti ti-bus text-[#333] text-xs" />
                  <div className="flex-1 h-px bg-[#222]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#333]" />
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-sm">{moment(bookingToCancel.arrival, "HH:mm").format("hh:mm A")}</div>
                  <div className="text-[#555] text-xs">{bookingToCancel.to}</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#1c1c1c]">
                <div>
                  <div className="text-[#444] text-[10px] uppercase tracking-widest">Date</div>
                  <div className="text-white text-xs font-semibold mt-0.5">{moment(bookingToCancel.journeyDate).format("DD MMM YYYY")}</div>
                </div>
                <div>
                  <div className="text-[#444] text-[10px] uppercase tracking-widest">Seats</div>
                  <div className="text-white text-xs font-semibold mt-0.5">{bookingToCancel.seats.join(", ")}</div>
                </div>
                <div>
                  <div className="text-[#444] text-[10px] uppercase tracking-widest">Amount</div>
                  {/* ✅ Correct cancel price */}
                  <div className="text-red-400 text-xs font-black mt-0.5">₹{getDisplayPrice(bookingToCancel)}</div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-950/20 border border-yellow-900/30 rounded-xl p-4 mb-5">
              <div className="flex items-center gap-2 mb-2">
                <i className="ti ti-info-circle text-yellow-500 text-sm" />
                <span className="text-yellow-500 text-xs font-bold uppercase tracking-widest">Cancellation Policy</span>
              </div>
              {[
                "Cancellation is permanent and cannot be reversed",
                "Seats will be released back to the pool immediately",
                "Refunds are processed within 5–7 business days",
              ].map((policy, i) => (
                <div key={i} className="flex items-start gap-2 mt-2">
                  <div className="w-1 h-1 rounded-full bg-yellow-600 mt-1.5 flex-shrink-0" />
                  <span className="text-yellow-600/80 text-xs">{policy}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setShowCancelModal(false); setBookingToCancel(null); }}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-[#aaa] bg-[#1a1a1a] border border-[#222] hover:text-white hover:border-[#333] transition-all cursor-pointer">
                Keep Booking
              </button>
              <button onClick={confirmCancel} disabled={cancelling}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60">
                {cancelling ? (
                  <><i className="ti ti-loader-2 animate-spin text-base" />Cancelling...</>
                ) : (
                  <><i className="ti ti-trash text-base" />Yes, Cancel</>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── PRINT / TICKET MODAL ── */}
      {showPrintModal && selectedBooking && (
        <Modal
          width={520}
          title="Your Ticket"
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
                <div className="text-white font-bold">{selectedBooking?.user}</div>
                {/* ✅ Show bus type on ticket */}
                <div className="text-blue-200 text-xs">{selectedBooking?.busType || selectedBooking?.name}</div>
              </div>
            </div>

            {/* Route */}
            <div className="px-6 py-4 flex items-center gap-4 border-b border-dashed border-gray-200">
              <div className="text-center">
                <div className="text-blue-600 font-black text-xl">{selectedBooking?.from}</div>
                <div className="text-gray-400 text-xs mt-1">{moment(selectedBooking?.departure, "HH:mm").format("hh:mm A")}</div>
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
                <div className="text-gray-400 text-xs mt-1">{moment(selectedBooking?.arrival, "HH:mm").format("hh:mm A")}</div>
              </div>
            </div>

            {/* ✅ Seat Categories on ticket */}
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
                <div className="text-gray-800 font-semibold text-sm">{selectedBooking?.seats.join(", ")}</div>
              </div>
            )}

            {/* Details + QR */}
            <div className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Bus</div>
                  <div className="text-gray-800 font-semibold text-sm mt-0.5">{selectedBooking?.name} #{selectedBooking?.busNumber}</div>
                </div>
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Journey Date</div>
                  <div className="text-gray-800 font-semibold text-sm mt-0.5">
                    {moment(selectedBooking?.journeyDate).format("DD MMM YYYY")}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-widest">Total Price</div>
                  {/* ✅ Correct total price on ticket */}
                  <div className="text-blue-600 font-black text-xl mt-0.5">
                    ₹{getDisplayPrice(selectedBooking)}
                  </div>
                </div>
              </div>

              <QRCode
                value={JSON.stringify({
                  Name: selectedBooking?.user,
                  Bus: selectedBooking?.name,
                  From: selectedBooking?.from,
                  To: selectedBooking?.to,
                  Departure: moment(selectedBooking?.departure, "HH:mm").format("hh:mm A"),
                  Arrival: moment(selectedBooking?.arrival, "HH:mm").format("hh:mm A"),
                  Date: selectedBooking?.journeyDate,
                  Seats: selectedBooking?.seats?.toString(),
                  // ✅ Category info in QR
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

export default Bookings;