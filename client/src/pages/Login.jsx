import React, { useState } from "react";
import { Form, message } from "antd";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ShowLoading, HideLoading } from "../redux/alertsSlice";
import { Helmet } from "react-helmet-async";
import logo from "../assets/img/logo.png";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [passwordShown, setPasswordShown] = useState(false);

  const onFinish = async (values) => {
    try {
      dispatch(ShowLoading());
      const response = await axios.post("http://localhost:5000/api/auth/login", values);
      dispatch(HideLoading());
      if (response.data.success) {
        message.success(response.data.message);
        localStorage.setItem("token", response.data.data);
        localStorage.setItem("user_id", response.data.user._id);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        const idTrip = localStorage.getItem("idTrip");
        if (response.data.user.isAdmin === true) {
          navigate("/admin/buses");
        } else if (idTrip !== null) {
          navigate(`/book-now/${idTrip}`);
        } else {
          navigate("/bookings");
        }
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.message);
    }
  };

  return (
    <>
      <Helmet><title>RideX — Login</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a] flex">

        {/* LEFT — Illustration */}
        <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[#111] border-r border-[#1c1c1c] p-12 relative overflow-hidden">

          {/* Background pattern */}
          <div className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, #3b82f6 1px, transparent 0)`,
              backgroundSize: "40px 40px"
            }}
          />

          {/* Brand */}
          <div className="flex items-center gap-3 relative z-10">
            <img src={logo} alt="RideX" className="w-9 h-9 rounded-xl object-cover" />
            <div>
              <div className="text-white font-black text-xl">RideX</div>
              <div className="text-[#444] text-xs">Bus Booking Platform</div>
            </div>
          </div>

          {/* Center content */}
          <div className="relative z-10">
            <div className="w-16 h-16 bg-blue-950 rounded-2xl flex items-center justify-center mb-6">
              <i className="ti ti-bus text-blue-400 text-3xl" />
            </div>
            <h2 className="text-white font-black text-4xl leading-tight mb-4">
              Travel smarter,<br />
              <span className="text-blue-400">book faster.</span>
            </h2>
            <p className="text-[#444] text-sm leading-relaxed max-w-sm">
              Book bus tickets across India in seconds. Choose your seat, pay securely, and you're ready to go.
            </p>

            {/* Stats */}
            <div className="flex gap-6 mt-8">
              <div>
                <div className="text-white font-black text-2xl">500+</div>
                <div className="text-[#444] text-xs mt-0.5">Routes</div>
              </div>
              <div className="w-px bg-[#1c1c1c]" />
              <div>
                <div className="text-white font-black text-2xl">50k+</div>
                <div className="text-[#444] text-xs mt-0.5">Passengers</div>
              </div>
              <div className="w-px bg-[#1c1c1c]" />
              <div>
                <div className="text-white font-black text-2xl">100+</div>
                <div className="text-[#444] text-xs mt-0.5">Cities</div>
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="text-[#333] text-xs relative z-10">
            © 2026 RideX. All rights reserved.
          </div>
        </div>

        {/* RIGHT — Login Form */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm">

            {/* Mobile brand */}
            <div className="flex items-center gap-3 mb-8 lg:hidden">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black">R</div>
              <div className="text-white font-black text-lg">RideX</div>
            </div>

            {/* Header */}
            <div className="mb-8">
              <h1 className="text-white font-black text-3xl mb-1">Welcome back</h1>
              <p className="text-[#444] text-sm">Sign in to your RideX account</p>
            </div>

            <Form onFinish={onFinish} layout="vertical">

              {/* Email */}
              <Form.Item
                name="email"
                rules={[{ required: true, message: "Please enter your email" }]}
              >
                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="text-[#888] text-xs uppercase tracking-widest">Email</label>
                  <div className="relative">
                    <i className="ti ti-mail absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      className="w-full bg-[#111] border border-[#222] text-white text-sm rounded-xl pl-9 pr-4 py-3 outline-none focus:border-blue-600 transition-colors placeholder-[#333]"
                    />
                  </div>
                </div>
              </Form.Item>

              {/* Password */}
              <Form.Item
                name="password"
                rules={[{ required: true, message: "Please enter your password" }]}
              >
                <div className="flex flex-col gap-1.5 mb-2">
                  <label className="text-[#888] text-xs uppercase tracking-widest">Password</label>
                  <div className="relative">
                    <i className="ti ti-lock absolute left-3 top-1/2 -translate-y-1/2 text-[#444] text-sm" />
                    <input
                      type={passwordShown ? "text" : "password"}
                      placeholder="••••••••"
                      className="w-full bg-[#111] border border-[#222] text-white text-sm rounded-xl pl-9 pr-10 py-3 outline-none focus:border-blue-600 transition-colors placeholder-[#333]"
                    />
                    <button
                      type="button"
                      onClick={() => setPasswordShown(!passwordShown)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444] hover:text-[#888] transition-colors"
                    >
                      <i className={`ti ${passwordShown ? "ti-eye-off" : "ti-eye"} text-sm`} />
                    </button>
                  </div>
                </div>
              </Form.Item>

              {/* Forgot Password */}
              <div className="flex justify-end mb-6">
                <Link to="/forgot-password" className="text-blue-500 text-xs hover:text-blue-400 transition-colors">
                  Forgot password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold py-3 rounded-xl transition-all duration-150 flex items-center justify-center gap-2 text-sm"
              >
                <i className="ti ti-login text-base" />
                Sign in
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-[#1c1c1c]" />
                <span className="text-[#333] text-xs">or</span>
                <div className="flex-1 h-px bg-[#1c1c1c]" />
              </div>

              {/* Register link */}
              <div className="text-center">
                <span className="text-[#444] text-sm">Don't have an account? </span>
                <Link to="/register" className="text-blue-500 font-semibold hover:text-blue-400 transition-colors text-sm">
                  Create account
                </Link>
              </div>

              {/* Back to home */}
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

export default Login;