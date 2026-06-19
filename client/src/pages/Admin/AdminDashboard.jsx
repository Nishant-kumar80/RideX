import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { axiosInstance } from "../../helpers/axiosInstance";
import { HideLoading, ShowLoading } from "../../redux/alertsSlice";
import { message } from "antd";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import moment from "moment";

function AdminDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.users);

  const [buses, setBuses] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      dispatch(ShowLoading());
      const [busRes, userRes, bookingRes] = await Promise.all([
        axiosInstance.post("/api/buses/get-all-buses", {}),
        axiosInstance.get("/api/users/get-all-users"),
        axiosInstance.get("/api/bookings/get-all-bookings"),
      ]);
      dispatch(HideLoading());
      if (busRes.data.success) setBuses(busRes.data.data);
      if (userRes.data.success) setUsers(userRes.data.data);
      if (bookingRes.data.success) {
        const valid = bookingRes.data.data.filter(
          (b) => b.bus !== null && b.user !== null
        );
        setBookings(valid);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ✅ Correct price using totalPrice from booking
  const getBookingPrice = (booking) => {
    if (booking.totalPrice && booking.totalPrice > 0) return booking.totalPrice;
    return (booking.bus?.price || 0) * (booking.seats?.length || 0);
  };

  // ✅ Correct total revenue
  const totalRevenue = bookings.reduce((acc, b) => acc + getBookingPrice(b), 0);

  const runningBuses = buses.filter((b) => b.status === "Running").length;
  const yetToStart = buses.filter((b) => b.status === "Yet to start").length;
  const completed = buses.filter((b) => b.status === "Completed").length;
  const totalSeats = bookings.reduce((acc, b) => acc + (b.seats?.length || 0), 0);

  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const recentUsers = [...users]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getStatusStyle = (status) => {
    if (status === "Running") return "bg-green-950 text-green-400 border-green-900";
    if (status === "Completed") return "bg-[#1a1a1a] text-[#555] border-[#222]";
    return "bg-blue-950 text-blue-400 border-blue-900";
  };

  const stats = [
    {
      label: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString()}`,
      icon: "ti-coin",
      color: "text-green-400",
      bg: "bg-green-950/30 border-green-900/30",
      iconBg: "bg-green-950 border-green-900",
      sub: `${totalSeats} seats sold`,
    },
    {
      label: "Total Bookings",
      value: bookings.length,
      icon: "ti-ticket",
      color: "text-blue-400",
      bg: "bg-blue-950/30 border-blue-900/30",
      iconBg: "bg-blue-950 border-blue-900",
      sub: "All time bookings",
    },
    {
      label: "Total Buses",
      value: buses.length,
      icon: "ti-bus",
      color: "text-purple-400",
      bg: "bg-purple-950/30 border-purple-900/30",
      iconBg: "bg-purple-950 border-purple-900",
      sub: `${runningBuses} currently running`,
    },
    {
      label: "Total Users",
      value: users.length,
      icon: "ti-users",
      color: "text-yellow-400",
      bg: "bg-yellow-950/30 border-yellow-900/30",
      iconBg: "bg-yellow-950 border-yellow-900",
      sub: "Registered passengers",
    },
  ];

  return (
    <>
      <Helmet><title>RideX — Admin Dashboard</title></Helmet>

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-white font-black text-2xl">
              Welcome back, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="text-[#444] text-sm mt-1">
              Here's what's happening on your platform today
            </p>
          </div>
          <button onClick={fetchAll}
            className="flex items-center gap-2 px-4 py-2 bg-[#161616] border border-[#252525] text-[#888] hover:text-white hover:border-[#333] rounded-xl text-sm font-semibold transition-all cursor-pointer">
            <i className="ti ti-refresh text-base" />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {stats.map((stat, i) => (
            <div key={i} className={`rounded-2xl border p-5 ${stat.bg}`}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${stat.iconBg}`}>
                  <i className={`ti ${stat.icon} ${stat.color} text-lg`} />
                </div>
                <i className="ti ti-trending-up text-[#333] text-sm" />
              </div>
              <div className={`font-black text-2xl ${stat.color} mb-1`}>{stat.value}</div>
              <div className="text-white text-sm font-semibold">{stat.label}</div>
              <div className="text-[#444] text-xs mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* ✅ NEW — Revenue Breakdown by Bus Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          {[
            {
              label: "Completed Trips Revenue",
              buses: buses.filter(b => b.status === "Completed"),
              bookings: bookings.filter(b => b.bus?.status === "Completed"),
              color: "text-[#555]",
              bg: "bg-[#111] border-[#1c1c1c]",
              icon: "ti-circle-check",
              iconColor: "text-[#444]",
            },
            {
              label: "Upcoming Trips Revenue",
              buses: buses.filter(b => b.status === "Yet to start"),
              bookings: bookings.filter(b => b.bus?.status === "Yet to start"),
              color: "text-blue-400",
              bg: "bg-blue-950/20 border-blue-900/30",
              icon: "ti-clock",
              iconColor: "text-blue-400",
            },
            {
              label: "Running Trips Revenue",
              buses: buses.filter(b => b.status === "Running"),
              bookings: bookings.filter(b => b.bus?.status === "Running"),
              color: "text-green-400",
              bg: "bg-green-950/20 border-green-900/30",
              icon: "ti-bus",
              iconColor: "text-green-400",
            },
          ].map((item, i) => {
            const rev = item.bookings.reduce((acc, b) => acc + getBookingPrice(b), 0);
            const seats = item.bookings.reduce((acc, b) => acc + (b.seats?.length || 0), 0);
            return (
              <div key={i} className={`rounded-2xl border p-4 ${item.bg}`}>
                <div className="flex items-center gap-2 mb-3">
                  <i className={`ti ${item.icon} ${item.iconColor} text-sm`} />
                  <span className="text-[#aaa] text-xs font-semibold">{item.label}</span>
                </div>
                <div className={`font-black text-xl ${item.color}`}>
                  ₹{rev.toLocaleString()}
                </div>
                <div className="text-[#444] text-xs mt-1">
                  {item.bookings.length} bookings · {seats} seats
                </div>
              </div>
            );
          })}
        </div>

        {/* Bus Status + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">

          {/* Bus Status */}
          <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="text-white font-bold text-sm">Bus Status</div>
              <button onClick={() => navigate("/admin/buses")}
                className="text-blue-400 text-xs font-semibold hover:text-blue-300 transition-colors cursor-pointer">
                View all →
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: "Yet to Start", count: yetToStart, color: "bg-blue-500", text: "text-blue-400" },
                { label: "Running", count: runningBuses, color: "bg-green-500", text: "text-green-400" },
                { label: "Completed", count: completed, color: "bg-[#333]", text: "text-[#555]" },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[#888] text-xs">{item.label}</span>
                    <span className={`text-xs font-bold ${item.text}`}>{item.count}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: buses.length ? `${(item.count / buses.length) * 100}%` : "0%" }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-[#1a1a1a] flex items-center justify-between">
              <span className="text-[#444] text-xs">Total buses</span>
              <span className="text-white text-sm font-bold">{buses.length}</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-2 bg-[#111] border border-[#1c1c1c] rounded-2xl p-5">
            <div className="text-white font-bold text-sm mb-4">Quick Actions</div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Add New Bus", desc: "Create a new bus route", icon: "ti-plus", iconBg: "bg-blue-950 border-blue-900", iconColor: "text-blue-400", path: "/admin/buses" },
                { label: "Manage Buses", desc: `${buses.length} buses total`, icon: "ti-bus", iconBg: "bg-purple-950 border-purple-900", iconColor: "text-purple-400", path: "/admin/buses" },
                { label: "View Bookings", desc: `${bookings.length} total bookings`, icon: "ti-ticket", iconBg: "bg-green-950 border-green-900", iconColor: "text-green-400", path: "/admin/bookings" },
                { label: "Manage Users", desc: `${users.length} registered users`, icon: "ti-users", iconBg: "bg-yellow-950 border-yellow-900", iconColor: "text-yellow-400", path: "/admin/users" },
              ].map((action, i) => (
                <button key={i} onClick={() => navigate(action.path)}
                  className="flex items-center gap-3 p-4 bg-[#161616] border border-[#222] rounded-xl hover:border-[#333] hover:bg-[#1c1c1c] transition-all text-left cursor-pointer group">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${action.iconBg}`}>
                    <i className={`ti ${action.icon} ${action.iconColor} text-lg`} />
                  </div>
                  <div>
                    <div className="text-white text-sm font-semibold group-hover:text-blue-400 transition-colors">{action.label}</div>
                    <div className="text-[#444] text-xs mt-0.5">{action.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Bookings + Recent Users */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Recent Bookings */}
          <div className="lg:col-span-2 bg-[#111] border border-[#1c1c1c] rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1c1c1c]">
              <div className="text-white font-bold text-sm">Recent Bookings</div>
              <button onClick={() => navigate("/admin/bookings")}
                className="text-blue-400 text-xs font-semibold hover:text-blue-300 transition-colors cursor-pointer">
                View all →
              </button>
            </div>

            {recentBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <i className="ti ti-ticket-off text-[#333] text-2xl" />
                <span className="text-[#444] text-sm">No bookings yet</span>
              </div>
            ) : (
              recentBookings.map((booking, i) => {
                const price = getBookingPrice(booking);
                const hasCategories = booking.selectedSeatsDetail?.length > 0;
                return (
                  <div key={booking._id}
                    className={`flex items-center gap-3 px-5 py-3.5 hover:bg-[#161616] transition-colors ${i !== recentBookings.length - 1 ? "border-b border-[#1a1a1a]" : ""}`}>
                    <div className="w-9 h-9 bg-blue-950 border border-blue-900 rounded-xl flex items-center justify-center flex-shrink-0">
                      <i className="ti ti-bus text-blue-400 text-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-semibold truncate">{booking.bus?.name}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${getStatusStyle(booking.bus?.status)}`}>
                          {booking.bus?.status === "Yet to start" ? "Upcoming" : booking.bus?.status}
                        </span>
                      </div>
                      <div className="text-[#555] text-xs mt-0.5">
                        {booking.bus?.from} → {booking.bus?.to} · {booking.user?.name}
                      </div>
                      {/* ✅ Show category info */}
                      {hasCategories && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {Object.entries(
                            booking.selectedSeatsDetail.reduce((acc, s) => {
                              if (!acc[s.catType]) acc[s.catType] = [];
                              acc[s.catType].push(s.seatNumber);
                              return acc;
                            }, {})
                          ).map(([catType, seats]) => (
                            <span key={catType} className="bg-[#1a1a1a] border border-[#222] text-[#555] text-[9px] px-1.5 py-0.5 rounded">
                              {catType}: {seats.join(", ")}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* ✅ Correct price */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-blue-400 font-bold text-sm">₹{price}</div>
                      <div className="text-[#444] text-xs">{booking.seats?.length} seat{booking.seats?.length !== 1 ? "s" : ""}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Recent Users */}
          <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1c1c1c]">
              <div className="text-white font-bold text-sm">New Users</div>
              <button onClick={() => navigate("/admin/users")}
                className="text-blue-400 text-xs font-semibold hover:text-blue-300 transition-colors cursor-pointer">
                View all →
              </button>
            </div>
            {recentUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <i className="ti ti-users-off text-[#333] text-2xl" />
                <span className="text-[#444] text-sm">No users yet</span>
              </div>
            ) : (
              recentUsers.map((u, i) => (
                <div key={u._id}
                  className={`flex items-center gap-3 px-5 py-3.5 hover:bg-[#161616] transition-colors ${i !== recentUsers.length - 1 ? "border-b border-[#1a1a1a]" : ""}`}>
                  <div className="w-9 h-9 bg-blue-900 rounded-full flex items-center justify-center text-blue-300 text-xs font-bold flex-shrink-0">
                    {getInitials(u.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-semibold truncate">{u.name}</div>
                    <div className="text-[#444] text-xs truncate">{u.email}</div>
                  </div>
                  <div className="text-[#333] text-[10px] flex-shrink-0">{moment(u.createdAt).fromNow()}</div>
                </div>
              ))
            )}
            <div className="px-5 py-3 border-t border-[#1a1a1a] bg-[#0d0d0d] flex items-center justify-between">
              <span className="text-[#444] text-xs">Total users</span>
              <span className="text-white text-sm font-bold">{users.length}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;