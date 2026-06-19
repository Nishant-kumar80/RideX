import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import { SetUser } from "../redux/usersSlice";
import { useDispatch, useSelector } from "react-redux";
import DefaultLayout from "./DefaultLayout";
import logo from "../assets/img/logo.png";

function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.users);
  const navigate = useNavigate();
  const [authStatus, setAuthStatus] = useState("checking");

  const validateToken = useCallback(async () => {
    const token = localStorage.getItem("token");
    const user_id = localStorage.getItem("user_id");

    // No token — go to login
    if (!token || !user_id) {
      setAuthStatus("invalid");
      navigate("/login");
      return;
    }

    // ✅ STEP 1 — Instantly restore from localStorage (no waiting!)
    // User sees the page immediately — just like Gmail/Spotify
    const cachedUser = localStorage.getItem("user");
    if (cachedUser) {
      try {
        const parsedUser = JSON.parse(cachedUser);
        dispatch(SetUser(parsedUser));
        setAuthStatus("valid"); // ← show page RIGHT NOW
      } catch {
        // corrupted cache — will verify below
      }
    }

    // ✅ STEP 2 — Silently verify token in background
    // User is already seeing the page while this runs
    try {
      const response = await axios.get(`/api/users/${user_id}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000,
      });

      if (response.data.success) {
        // Update Redux + localStorage with fresh data from DB
        dispatch(SetUser(response.data.data));
        localStorage.setItem("user", JSON.stringify(response.data.data));
        setAuthStatus("valid");
      } else {
        handleInvalidSession("Session invalid. Please login again.");
      }

    } catch (error) {
      const status = error?.response?.status;

      if (status === 401 || status === 403) {
        // Token truly invalid — log out even if we showed the page
        handleInvalidSession("Your session has expired. Please login again.");
      } else if (!error.response) {
        // Network error — user is already seeing page from cache
        // Just warn them, don't log out
        if (authStatus !== "valid") {
          setAuthStatus("valid");
        }
        message.warning("Running in offline mode. Some features may not work.");
      } else {
        handleInvalidSession("Authentication failed. Please login again.");
      }
    }
  }, [dispatch, navigate]);

  const handleInvalidSession = (errorMessage) => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user");
    message.error(errorMessage);
    setAuthStatus("invalid");
    navigate("/login");
  };

  useEffect(() => {
    validateToken();
  }, [validateToken]);

  // Only show loader if NO cached user exists at all
  // (first ever login — cache is empty)
  if (authStatus === "checking") {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-5">
          <img src={logo} alt="RideX" className="w-14 h-14 rounded-2xl object-cover" />
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-[#444] text-sm">Loading your account...</span>
        </div>
      </div>
    );
  }

  if (authStatus === "invalid") {
    return null;
  }

  return (
    <div>
      {user && <DefaultLayout>{children}</DefaultLayout>}
    </div>
  );
}

export default ProtectedRoute;