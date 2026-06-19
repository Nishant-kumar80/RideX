import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, message } from "antd";
import axios from "axios";
import { useDispatch } from "react-redux";
import { ShowLoading, HideLoading } from "../redux/alertsSlice";
import { Helmet } from "react-helmet-async";
import logo from "../assets/img/logo.png";

// Steps: "form" → "otp" → done (navigate to login)
function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [passwordShown, setPasswordShown] = useState(false);
  const [confirmShown, setConfirmShown] = useState(false);

  const [step, setStep] = useState("form"); // "form" | "otp"
  const [formValues, setFormValues] = useState(null); // store form data while waiting for OTP
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // ── Start resend countdown ──
  const startTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  // ── Step 1: Validate form → send OTP ──
  const onFinish = async (values) => {
    if (values.password !== values.confirmPassword) {
      message.error("Passwords do not match!");
      return;
    }
    try {
      dispatch(ShowLoading());
      const res = await axios.post("/api/otp/send", {
        email: values.email,
        name: values.name,
      });
      dispatch(HideLoading());
      if (res.data.success) {
        setFormValues(values);
        setStep("otp");
        startTimer();
        message.success("OTP sent to your email!");
      } else {
        message.error(res.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.response?.data?.message || error.message);
    }
  };

  // ── Step 2: Verify OTP → register user ──
  const onVerifyOTP = async () => {
    if (otp.length !== 6) {
      message.error("Please enter the 6-digit OTP");
      return;
    }
    try {
      setOtpLoading(true);
      // Verify OTP
      const verifyRes = await axios.post("/api/otp/verify", {
        email: formValues.email,
        otp,
      });
      if (!verifyRes.data.success) {
        message.error(verifyRes.data.message);
        setOtpLoading(false);
        return;
      }
      // OTP verified → create user
      dispatch(ShowLoading());
      const registerRes = await axios.post("/api/auth/create-user", formValues);
      dispatch(HideLoading());
      setOtpLoading(false);
      if (registerRes.data.success) {
        message.success("Account created successfully!");
        navigate("/login");
      } else {
        message.error(registerRes.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      setOtpLoading(false);
      message.error(error.message);
    }
  };

  // ── Resend OTP ──
  const onResendOTP = async () => {
    try {
      dispatch(ShowLoading());
      const res = await axios.post("/api/otp/send", {
        email: formValues.email,
        name: formValues.name,
      });
      dispatch(HideLoading());
      if (res.data.success) {
        message.success("New OTP sent!");
        setOtp("");
        startTimer();
      } else {
        message.error(res.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.response?.data?.message || error.message);
    }
  };

  const inputClass =
    "w-full bg-[#111] border border-[#222] text-white text-sm rounded-xl pl-9 pr-4 py-3 outline-none focus:border-blue-600 transition-colors placeholder-[#333]";

  // ────────────────────────────────────────────────────────────
  // LEFT PANEL (shared)
  // ────────────────────────────────────────────────────────────
  const LeftPanel = () => (
    <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[#111] border-r border-[#1c1c1c] p-12 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: `radial-gradient(circle at 1px 1px, #3b82f6 1px, transparent 0)`, backgroundSize: "40px 40px" }}
      />
      <div className="flex items-center gap-3 relative z-10">
        <img src={logo} alt="RideX" className="w-9 h-9 rounded-xl object-cover" />
        <div>
          <div className="text-white font-black text-xl">RideX</div>
          <div className="text-[#444] text-xs">Bus Booking Platform</div>
        </div>
      </div>
      <div className="relative z-10">
        <div className="w-16 h-16 bg-blue-950 rounded-2xl flex items-center justify-center mb-6">
          <i className="ti ti-user-plus text-blue-400 text-3xl" />
        </div>
        <h2 className="text-white font-black text-4xl leading-tight mb-4">
          Join thousands of<br />
          <span className="text-blue-400">happy travelers.</span>
        </h2>
        <p className="text-[#444] text-sm leading-relaxed max-w-sm">
          Create your free account and start booking bus tickets across India instantly.
        </p>
        <div className="flex flex-col gap-3 mt-8">
          {[
            { icon: "ti-shield-check", text: "Secure & encrypted payments" },
            { icon: "ti-ticket", text: "Instant booking confirmation" },
            { icon: "ti-mail", text: "Email confirmation on every booking" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-7 h-7 bg-blue-950 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className={`ti ${item.icon} text-blue-400 text-sm`} />
              </div>
              <span className="text-[#555] text-sm">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="text-[#333] text-xs relative z-10">© 2026 RideX. All rights reserved.</div>
    </div>
  );

  // ────────────────────────────────────────────────────────────
  // OTP STEP
  // ────────────────────────────────────────────────────────────
  if (step === "otp") {
    return (
      <>
        <Helmet><title>RideX — Verify Email</title></Helmet>
        <div className="min-h-screen bg-[#0a0a0a] flex">
          <LeftPanel />
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-sm">

              {/* Mobile brand */}
              <div className="flex items-center gap-3 mb-8 lg:hidden">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black">R</div>
                <div className="text-white font-black text-lg">RideX</div>
              </div>

              {/* Icon */}
              <div className="w-14 h-14 bg-blue-950 border border-blue-900 rounded-2xl flex items-center justify-center mb-6">
                <i className="ti ti-mail-check text-blue-400 text-2xl" />
              </div>

              <h1 className="text-white font-black text-3xl mb-1">Check your email</h1>
              <p className="text-[#444] text-sm mb-1">
                We sent a 6-digit OTP to
              </p>
              <p className="text-blue-400 text-sm font-semibold mb-8">{formValues?.email}</p>

              {/* OTP Input */}
              <div className="mb-6">
                <label className="block text-[#888] text-xs uppercase tracking-widest mb-2">Enter OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="• • • • • •"
                  className="w-full bg-[#111] border border-[#222] text-white text-2xl font-black text-center rounded-xl px-4 py-4 outline-none focus:border-blue-600 transition-colors placeholder-[#222] tracking-[12px]"
                />
                <p className="text-[#333] text-xs mt-2">OTP expires in 10 minutes</p>
              </div>

              {/* Verify button */}
              <button
                onClick={onVerifyOTP}
                disabled={otpLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all duration-150 flex items-center justify-center gap-2 text-sm mb-4"
              >
                {otpLoading ? (
                  <><i className="ti ti-loader-2 animate-spin text-base" /> Verifying...</>
                ) : (
                  <><i className="ti ti-shield-check text-base" /> Verify & Create Account</>
                )}
              </button>

              {/* Resend */}
              <div className="text-center">
                {resendTimer > 0 ? (
                  <p className="text-[#333] text-sm">Resend OTP in <span className="text-[#555]">{resendTimer}s</span></p>
                ) : (
                  <button
                    onClick={onResendOTP}
                    className="text-blue-500 hover:text-blue-400 text-sm font-semibold transition-colors"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              {/* Back */}
              <div className="text-center mt-4">
                <button
                  onClick={() => { setStep("form"); setOtp(""); }}
                  className="text-[#333] text-xs hover:text-[#555] transition-colors flex items-center justify-center gap-1 mx-auto"
                >
                  <i className="ti ti-arrow-left text-xs" />
                  Back to registration
                </button>
              </div>

            </div>
          </div>
        </div>
      </>
    );
  }

  // ────────────────────────────────────────────────────────────
  // REGISTRATION FORM STEP
  // ────────────────────────────────────────────────────────────
  return (
    <>
      <Helmet><title>RideX — Register</title></Helmet>
      <div className="min-h-screen bg-[#0a0a0a] flex">
        <LeftPanel />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm">

            {/* Mobile brand */}
            <div className="flex items-center gap-3 mb-8 lg:hidden">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black">R</div>
              <div className="text-white font-black text-lg">RideX</div>
            </div>

            <div className="mb-8">
              <h1 className="text-white font-black text-3xl mb-1">Create account</h1>
              <p className="text-[#444] text-sm">Join RideX and start your journey</p>
            </div>

            <Form onFinish={onFinish} layout="vertical">

              {/* Full Name */}
              <Form.Item name="name" rules={[{ required: true, message: "Please enter your name" }]}>
                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="text-[#888] text-xs uppercase tracking-widest">Full Name</label>
                  <div className="relative">
                    <i className="ti ti-user absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm" />
                    <input type="text" placeholder="John Doe" className={inputClass} />
                  </div>
                </div>
              </Form.Item>

              {/* Email */}
              <Form.Item name="email" rules={[{ required: true, type: "email", message: "Please enter a valid email" }]}>
                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="text-[#888] text-xs uppercase tracking-widest">Email</label>
                  <div className="relative">
                    <i className="ti ti-mail absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm" />
                    <input type="email" placeholder="you@example.com" className={inputClass} />
                  </div>
                </div>
              </Form.Item>

              {/* Password */}
              <Form.Item name="password" rules={[{ required: true, min: 6, message: "Min 6 characters" }]}>
                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="text-[#888] text-xs uppercase tracking-widest">Password</label>
                  <div className="relative">
                    <i className="ti ti-lock absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm" />
                    <input
                      type={passwordShown ? "text" : "password"}
                      placeholder="Min 6 characters"
                      className={`${inputClass} pr-10`}
                    />
                    <button type="button" onClick={() => setPasswordShown(!passwordShown)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444] hover:text-[#888] transition-colors">
                      <i className={`ti ${passwordShown ? "ti-eye-off" : "ti-eye"} text-sm`} />
                    </button>
                  </div>
                </div>
              </Form.Item>

              {/* Confirm Password */}
              <Form.Item name="confirmPassword" rules={[{ required: true, message: "Please confirm your password" }]}>
                <div className="flex flex-col gap-1.5 mb-6">
                  <label className="text-[#888] text-xs uppercase tracking-widest">Confirm Password</label>
                  <div className="relative">
                    <i className="ti ti-lock-check absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm" />
                    <input
                      type={confirmShown ? "text" : "password"}
                      placeholder="Repeat your password"
                      className={`${inputClass} pr-10`}
                    />
                    <button type="button" onClick={() => setConfirmShown(!confirmShown)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444] hover:text-[#888] transition-colors">
                      <i className={`ti ${confirmShown ? "ti-eye-off" : "ti-eye"} text-sm`} />
                    </button>
                  </div>
                </div>
              </Form.Item>

              {/* Submit */}
              <button type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold py-3 rounded-xl transition-all duration-150 flex items-center justify-center gap-2 text-sm">
                <i className="ti ti-mail-forward text-base" />
                Send Verification OTP
              </button>

              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-[#1c1c1c]" />
                <span className="text-[#333] text-xs">or</span>
                <div className="flex-1 h-px bg-[#1c1c1c]" />
              </div>

              <div className="text-center">
                <span className="text-[#444] text-sm">Already have an account? </span>
                <Link to="/login" className="text-blue-500 font-semibold hover:text-blue-400 transition-colors text-sm">Sign in</Link>
              </div>

              <div className="text-center mt-4">
                <Link to="/" className="text-[#333] text-xs hover:text-[#555] transition-colors flex items-center justify-center gap-1">
                  <i className="ti ti-arrow-left text-xs" />
                  Back to home
                </Link>
              </div>

            </Form>
          </div>
        </div>
      </div>
    </>
  );
}

export default Register;