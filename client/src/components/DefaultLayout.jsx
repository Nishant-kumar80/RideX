import React, { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import logo from "../assets/img/logo.png";

function DefaultLayout({ children }) {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user } = useSelector((state) => state.users);
  const dropdownRef = useRef(null);

  const userMenu = [
    { name: "Home", path: "/easy-booking", icon: "ti-home" },
    { name: "My Bookings", path: "/bookings", icon: "ti-ticket" },
    { name: "History", path: "/history", icon: "ti-history" }, // ✅ added
  ];

  const adminMenu = [
    { name: "Dashboard", path: "/admin/dashboard", icon: "ti-layout-dashboard" },
    { name: "Buses", path: "/admin/buses", icon: "ti-bus" },
    { name: "Users", path: "/admin/users", icon: "ti-users" },
    { name: "Bookings", path: "/admin/bookings", icon: "ti-calendar" },
  ];

  const menuToRender = user?.isAdmin ? adminMenu : userMenu;

  let activeRoute = window.location.pathname;
  if (window.location.pathname.includes("book-now")) {
    activeRoute = "/easy-booking";
  }

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    // ✅ save cancelled bookings before clearing
    const cancelledBookings = localStorage.getItem("cancelledBookings");
    localStorage.clear();
    // ✅ restore cancelled bookings after clearing
    if (cancelledBookings) {
      localStorage.setItem("cancelledBookings", cancelledBookings);
    }
    navigate("/");
  };

  const dropdownItems = user?.isAdmin
    ? [
        { label: "Profile", icon: "ti-user", path: "/profile" },
        { label: "Logout", icon: "ti-logout", action: handleLogout, danger: true },
      ]
    : [
        { label: "Profile", icon: "ti-user", path: "/profile" },
        { label: "Booking History", icon: "ti-history", path: "/history" },
        { label: "Logout", icon: "ti-logout", action: handleLogout, danger: true },
      ];

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] font-sans">

      {/* SIDEBAR */}
      <div className={`${collapsed ? "w-16" : "w-56"} transition-all duration-200 bg-[#111] border-r border-[#1c1c1c] flex flex-col flex-shrink-0`}>

        {/* Brand */}
        <div
          onClick={() => navigate("/easy-booking")}
          className="flex items-center gap-3 px-4 py-5 border-b border-[#1c1c1c] cursor-pointer hover:bg-[#1a1a1a] transition-all"
        >
          <img src={logo} alt="Logo" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
          {!collapsed && (
            <div>
              <div className="text-white font-black text-lg tracking-tight">RideX</div>
              <div className="text-[10px] text-[#444]">Bus Booking Platform</div>
            </div>
          )}
        </div>

        {/* User Card */}
        {!collapsed && (
          <div
            onClick={() => navigate("/profile")}
            className="mx-2 mt-3 p-3 bg-[#161616] rounded-xl border border-[#1f1f1f] flex items-center gap-2 cursor-pointer hover:border-[#2a2a2a] hover:bg-[#1a1a1a] transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-blue-900 flex items-center justify-center text-blue-300 text-xs font-bold flex-shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="overflow-hidden flex-1">
              <div className="text-[#e5e5e5] text-xs font-medium truncate">{user?.name || "User"}</div>
              <div className="text-[#444] text-[10px] truncate">{user?.email}</div>
              {user?.isAdmin && (
                <span className="text-[9px] bg-blue-900 text-blue-400 px-2 py-0.5 rounded mt-0.5 inline-block">Admin</span>
              )}
            </div>
            <i className="ti ti-chevron-right text-[#333] text-xs" />
          </div>
        )}

        {/* Collapse Toggle */}
        <div
          className="flex items-center justify-center py-3 cursor-pointer text-[#333] hover:text-[#666] transition-colors"
          onClick={() => setCollapsed(!collapsed)}
        >
          <i className={`ti ${collapsed ? "ti-layout-sidebar-right" : "ti-layout-sidebar"} text-lg`} />
        </div>

        {/* Nav Items */}
        <div className="flex-1 px-2 overflow-y-auto">
          {!collapsed && (
            <div className="text-[9px] text-[#333] px-2 pb-1 pt-2 uppercase tracking-widest font-semibold">Menu</div>
          )}
          {menuToRender.map((item, idx) => (
            <div
              key={idx}
              onClick={() => navigate(item.path)}
              className={`relative flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg cursor-pointer mb-0.5 transition-all duration-150
                ${activeRoute === item.path ? "bg-blue-950 text-blue-400" : "text-[#555] hover:bg-[#181818] hover:text-[#aaa]"}
                ${collapsed ? "justify-center" : ""}
              `}
            >
              {activeRoute === item.path && (
                <div className="absolute left-0 top-[20%] h-[60%] w-[3px] bg-blue-500 rounded-full" />
              )}
              <i className={`ti ${item.icon} text-lg flex-shrink-0`} />
              {!collapsed && <span className="text-[13px]">{item.name}</span>}
            </div>
          ))}
        </div>

        {/* Logout */}
        <div
          onClick={handleLogout}
          className={`m-2 p-2.5 rounded-lg flex items-center gap-2 text-[#444] border border-[#1c1c1c] cursor-pointer hover:bg-[#1c1c1c] hover:text-red-400 hover:border-red-900 transition-all duration-150 ${collapsed ? "justify-center" : ""}`}
        >
          <i className="ti ti-logout text-lg" />
          {!collapsed && <span className="text-[13px]">Logout</span>}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Topbar */}
        <div className="bg-[#111] border-b border-[#1c1c1c] px-5 py-3 flex items-center justify-between">
          <div>
            <div className="text-[#f0f0f0] font-bold text-[15px]">
              {menuToRender.find((i) => i.path === activeRoute)?.name || "RideX"}
            </div>
            <div className="text-[#444] text-[11px] mt-0.5">{today}</div>
          </div>

          <div className="flex items-center gap-2">

            {/* Notification Bell */}
            <div className="relative w-8 h-8 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center cursor-pointer text-[#555] hover:text-[#aaa] hover:bg-[#1e1e1e] transition-all">
              <i className="ti ti-bell text-[17px]" />
              <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
            </div>

            {/* Avatar + Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl bg-[#161616] border border-[#222] hover:border-[#333] hover:bg-[#1e1e1e] transition-all cursor-pointer"
              >
                <div className="w-7 h-7 bg-blue-900 rounded-full flex items-center justify-center text-blue-300 text-[11px] font-bold">
                  {getInitials(user?.name)}
                </div>
                <span className="text-[#888] text-xs hidden sm:block max-w-[80px] truncate">
                  {user?.name?.split(" ")[0]}
                </span>
                <i className={`ti ti-chevron-down text-[#444] text-xs transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-52 bg-[#111] border border-[#1c1c1c] rounded-2xl shadow-2xl overflow-hidden z-50">

                  {/* Dropdown header */}
                  <div className="px-4 py-3 border-b border-[#1c1c1c] bg-[#0d0d0d]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-900 flex items-center justify-center text-blue-300 text-xs font-bold flex-shrink-0">
                        {getInitials(user?.name)}
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-white text-sm font-semibold truncate">{user?.name}</div>
                        <div className="text-[#444] text-[11px] truncate">{user?.email}</div>
                      </div>
                    </div>
                  </div>

                  <div className="py-1.5">
                    {dropdownItems.map((item, idx) =>
                      item.danger ? (
                        <button
                          key={idx}
                          onClick={() => { setDropdownOpen(false); item.action(); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-[#555] hover:text-red-400 hover:bg-red-950/30 transition-all text-left"
                        >
                          <i className={`ti ${item.icon} text-base`} />
                          <span className="text-[13px]">{item.label}</span>
                        </button>
                      ) : (
                        <button
                          key={idx}
                          onClick={() => { setDropdownOpen(false); navigate(item.path); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-[#888] hover:text-white hover:bg-[#1a1a1a] transition-all text-left"
                        >
                          <i className={`ti ${item.icon} text-base`} />
                          <span className="text-[13px]">{item.label}</span>
                        </button>
                      )
                    )}
                  </div>

                  <div className="px-4 py-2 border-t border-[#1c1c1c] bg-[#0d0d0d]">
                    <div className="text-[#333] text-[10px] text-center">RideX v1.0 · Bus Booking</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 p-4 overflow-y-auto bg-[#0a0a0a]">
          {children}
        </div>
      </div>
    </div>
  );
}

export default DefaultLayout;