import React, { lazy, Suspense } from "react";
import "./index.css";
import "antd/dist/reset.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Loader from "./components/Loader";
import PublicRoute from "./components/PublicRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import { useSelector } from "react-redux";
import BookingHistory from "./pages/BookingHistory";
import Profile from "./pages/Profile";
import logo from "./assets/img/logo.png";
import AdminDashboard from "./pages/Admin/AdminDashboard";

const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const AdminBookings = lazy(() => import("./pages/Admin/AdminBookings"));
const AdminBuses = lazy(() => import("./pages/Admin/AdminBuses"));
const AdminUsers = lazy(() => import("./pages/Admin/AdminUsers"));
const Home = lazy(() => import("./pages/Home"));
const BookNow = lazy(() => import("./pages/BookNow"));
const Bookings = lazy(() => import("./pages/Bookings"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const UpdatePassword = lazy(() => import("./pages/UpdatePassword"));
const EmailSent = lazy(() => import("./pages/EmailSent"));
const PasswordResetSuccess = lazy(() => import("./pages/PasswordResetSuccess"));

// ── Branded page loader — replaces generic Loader spinner ──
const PageLoader = () => (
  <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
    <div className="flex flex-col items-center gap-5">
      <img src={logo} alt="RideX" className="w-14 h-14 rounded-2xl object-cover" />
      <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <span className="text-[#444] text-sm">Loading...</span>
    </div>
  </div>
);

function App() {
  const { loading } = useSelector((state) => state.alerts);

  return (
    <div className="App">
      {/* Global loader — only for API calls like booking, search etc */}
      {loading && <Loader />}

      <BrowserRouter>
        {/* ✅ Suspense now uses branded PageLoader instead of generic Loader */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<PublicRoute><Index /></PublicRoute>} />
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
            <Route path="/email-sent" element={<PublicRoute><EmailSent /></PublicRoute>} />
            <Route path="/reset-password/:userId/:resetString" element={<PublicRoute><UpdatePassword /></PublicRoute>} />
            <Route path="/password-reset-success" element={<PublicRoute><PasswordResetSuccess /></PublicRoute>} />
            <Route path="/easy-booking" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
            <Route path="/book-now/:id" element={<ProtectedRoute><BookNow /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><BookingHistory /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute><AdminBookings /></ProtectedRoute>} />
            <Route path="/admin/buses" element={<ProtectedRoute><AdminBuses /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </div>
  );
}

export default App;