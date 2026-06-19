import React, { useState } from "react";
import { axiosInstance } from "../helpers/axiosInstance";
import { message } from "antd";

console.log("Key:", import.meta.env.VITE_RAZORPAY_KEY_ID);

function PaymentModal({ bus, selectedSeats, totalPrice, onSuccess, onClose, open }) {
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const handlePayment = async () => {
    try {
      setProcessing(true);

      // Step 1 — Create order on backend
      const orderRes = await axiosInstance.post("/api/bookings/create-order", {
        amount: totalPrice,
      });

      if (!orderRes.data.success) {
        message.error("Failed to create payment order");
        setProcessing(false);
        return;
      }

      const { orderId, amount, currency } = orderRes.data.data;

      // Step 2 — Open Razorpay checkout popup
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: "RideX",
        description: `${bus?.from} → ${bus?.to} · ${selectedSeats.length} seat(s)`,
        order_id: orderId,
        theme: { color: "#2563eb" },
        prefill: {
          name: localStorage.getItem("user")
            ? JSON.parse(localStorage.getItem("user")).name
            : "",
          email: localStorage.getItem("user")
            ? JSON.parse(localStorage.getItem("user")).email
            : "",
        },
        handler: async (response) => {
          // Step 3 — Verify payment on backend
          try {
            const verifyRes = await axiosInstance.post("/api/bookings/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              // Step 4 — Complete booking
              await onSuccess(verifyRes.data.data.transactionId);
            } else {
              message.error("Payment verification failed");
              setProcessing(false);
            }
          } catch (err) {
            message.error("Payment verification failed");
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", (response) => {
        message.error(`Payment failed: ${response.error.description}`);
        setProcessing(false);
      });

      rzp.open();

    } catch (error) {
      message.error(error.response?.data?.message || "Payment failed");
      setProcessing(false);
    }
  };

  // Seat display helper
  const seatsList = Array.isArray(selectedSeats) && typeof selectedSeats[0] === "object"
    ? selectedSeats.map((s) => s.seatNumber).join(", ")
    : selectedSeats.join(", ");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={!processing ? onClose : undefined}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 bg-[#111] border border-[#1c1c1c] rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1c1c1c] bg-[#0d0d0d]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-950 border border-blue-900 rounded-xl flex items-center justify-center">
              <i className="ti ti-credit-card text-blue-400 text-base" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">Complete Booking</div>
              <div className="text-[#444] text-xs">Review & pay securely</div>
            </div>
          </div>
          {!processing && (
            <button
              onClick={onClose}
              className="w-8 h-8 bg-[#1a1a1a] border border-[#252525] rounded-lg flex items-center justify-center text-[#555] hover:text-white hover:border-[#333] transition-all cursor-pointer"
            >
              <i className="ti ti-x text-sm" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5">

          {/* Bus Info */}
          <div className="bg-[#0d0d0d] border border-[#1c1c1c] rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-blue-950 border border-blue-900 rounded-xl flex items-center justify-center flex-shrink-0">
                <i className="ti ti-bus text-blue-400 text-base" />
              </div>
              <div>
                <div className="text-white text-sm font-bold">{bus?.name}</div>
                <div className="text-[#555] text-xs">{bus?.from} → {bus?.to}</div>
              </div>
            </div>

            {/* Order details */}
            <div className="border-t border-[#1c1c1c] pt-3 flex flex-col gap-2">
              <div className="flex justify-between">
                <span className="text-[#555] text-xs">Selected seats</span>
                <span className="text-[#ccc] text-xs font-semibold">{seatsList}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#555] text-xs">Quantity</span>
                <span className="text-[#ccc] text-xs font-semibold">{selectedSeats.length} seat(s)</span>
              </div>
              <div className="flex justify-between border-t border-[#1c1c1c] pt-2 mt-1">
                <span className="text-white text-sm font-bold">Total Amount</span>
                <span className="text-blue-400 text-xl font-black">₹{totalPrice}</span>
              </div>
            </div>
          </div>

          {/* Test mode info */}
          <div className="flex items-start gap-2.5 bg-blue-950/30 border border-blue-900/40 rounded-xl px-3 py-3 mb-4">
            <i className="ti ti-info-circle text-blue-400 text-sm flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-blue-300 text-xs font-semibold mb-1">Test Mode Active</div>
              <div className="text-blue-400/70 text-[11px] leading-relaxed">
                Use test card: <span className="font-bold text-blue-300">4111 1111 1111 1111</span><br />
                Expiry: Any future date · CVV: Any 3 digits · OTP: 1234 (if asked)
              </div>
            </div>
          </div>

          {/* Pay button */}
          <button
            onClick={handlePayment}
            disabled={processing}
            className="w-full bg-blue-600 hover:bg-blue-500 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {processing ? (
              <>
                <i className="ti ti-loader-2 animate-spin text-base" />
                Opening payment...
              </>
            ) : (
              <>
                <i className="ti ti-lock text-base" />
                Pay ₹{totalPrice} with Razorpay
              </>
            )}
          </button>

          {/* Security note */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <i className="ti ti-shield-check text-[#333] text-xs" />
            <span className="text-[#333] text-xs">100% secure · Powered by Razorpay</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentModal;