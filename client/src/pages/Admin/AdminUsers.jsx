import React, { useCallback, useState, useEffect } from "react";
import { HideLoading, ShowLoading } from "../../redux/alertsSlice";
import { useDispatch } from "react-redux";
import { axiosInstance } from "../../helpers/axiosInstance";
import { message } from "antd";
import { Helmet } from "react-helmet-async";
import moment from "moment";

function AdminUsers() {
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);

  const getUsers = useCallback(async () => {
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.get("/api/users/get-all-users");
      dispatch(HideLoading());
      if (response.data.success) {
        setUsers(response.data.data);
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.message);
    }
  }, [dispatch]);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <>
      <Helmet><title>RideX — Users</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a] p-5">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-white font-black text-2xl">Users</h1>
          <p className="text-[#444] text-sm mt-1">{users.length} registered users</p>
        </div>

        {/* Table */}
        <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl overflow-hidden">

          {/* Header Row */}
          <div className="grid px-5 py-3 border-b border-[#1c1c1c]"
            style={{ gridTemplateColumns: "2fr 2fr 1.5fr 1fr" }}>
            {["User", "Email", "Joined", "Status"].map((h) => (
              <div key={h} className="text-[#444] text-[10px] uppercase tracking-widest font-semibold">
                {h}
              </div>
            ))}
          </div>

          {/* Empty State */}
          {users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-12 h-12 bg-[#161616] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
                <i className="ti ti-users-off text-[#333] text-2xl" />
              </div>
              <div className="text-[#444] text-sm">No users found</div>
            </div>
          ) : (
            users.map((user, index) => (
              <div
                key={user._id}
                className={`grid px-5 py-4 items-center hover:bg-[#161616] transition-colors
                  ${index !== users.length - 1 ? "border-b border-[#1c1c1c]" : ""}`}
                style={{ gridTemplateColumns: "2fr 2fr 1.5fr 1fr" }}
              >
                {/* User */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-950 rounded-full flex items-center justify-center text-blue-400 text-xs font-bold flex-shrink-0">
                    {getInitials(user.name)}
                  </div>
                  <div>
                    <div className="text-white text-sm font-semibold">{user.name}</div>
                    <div className="text-[#444] text-[10px]">ID: {user._id?.slice(-6)}</div>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-2">
                  <i className="ti ti-mail text-[#444] text-sm" />
                  <span className="text-[#888] text-sm">{user.email}</span>
                </div>

                {/* Joined */}
                <div className="flex items-center gap-2">
                  <i className="ti ti-calendar text-[#444] text-sm" />
                  <span className="text-[#888] text-sm">
                    {moment(user.createdAt).format("DD MMM YYYY")}
                  </span>
                </div>

                {/* Status */}
                <div>
                  <span className="bg-green-950 text-green-400 border border-green-900 text-[10px] font-semibold px-2.5 py-1 rounded-full">
                    Active
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

export default AdminUsers;