import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { message, Form } from "antd";
import { axiosInstance } from "../helpers/axiosInstance";
import { ShowLoading, HideLoading } from "../redux/alertsSlice";
import { SetUser } from "../redux/usersSlice";
import { Helmet } from "react-helmet-async";
import moment from "moment";

function Profile() {
  const { user } = useSelector((state) => state.users);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("info");
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [passwordForm] = Form.useForm();
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const memberSince = user?.createdAt
    ? moment(user.createdAt).format("MMMM YYYY")
    : "2026";

  const handleUpdateName = async () => {
    if (!newName.trim()) { message.error("Name cannot be empty"); return; }
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.put(`/api/users/${user._id}`, { name: newName });
      dispatch(HideLoading());
      if (response.data.success) {
        dispatch(SetUser({ ...user, name: newName }));
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        localStorage.setItem("user", JSON.stringify({ ...stored, name: newName }));
        message.success("Name updated!");
        setEditingName(false);
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.response?.data?.message || error.message);
    }
  };

  const handleChangePassword = async (values) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error("New passwords do not match!");
      return;
    }
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.put(
        `/api/users/change-password/${user._id}`,
        { oldPassword: values.oldPassword, newPassword: values.newPassword }
      );
      dispatch(HideLoading());
      if (response.data.success) {
        message.success("Password changed successfully!");
        passwordForm.resetFields();
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.response?.data?.message || error.message);
    }
  };

  // High contrast input — visible text on dark bg
  const inputClass =
    "w-full bg-[#1e1e1e] border border-[#333] text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder-[#555]";

  return (
    <>
      <Helmet><title>RideX — Profile</title></Helmet>

      <div className="max-w-2xl mx-auto py-2">

        {/* ── Hero Card ── */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-2xl overflow-hidden mb-4">

          {/* Blue top strip */}
          <div className="bg-blue-700 px-6 py-5">
            <span className="text-blue-200 text-[11px] font-bold uppercase tracking-widest">
              My Account
            </span>
          </div>

          {/* Content */}
          <div className="px-6 pb-6 -mt-5">
            {/* Avatar */}
            <div className="flex items-end justify-between mb-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-900 border-[3px] border-[#141414] flex items-center justify-center text-blue-200 text-xl font-black">
                {getInitials(user?.name)}
              </div>
              {user?.isAdmin && (
                <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Admin
                </span>
              )}
            </div>

            {/* Name + email — high contrast */}
            <div className="text-white font-black text-xl mb-1">{user?.name}</div>
            <div className="text-[#999] text-sm mb-5">{user?.email}</div>

            {/* Info chips — clearly readable */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: "ti-calendar", label: "Member since", value: memberSince },
                { icon: "ti-shield-check", label: "Role", value: user?.isAdmin ? "Admin" : "Passenger" },
                { icon: "ti-mail", label: "Email", value: "Verified" },
              ].map((item, i) => (
                <div key={i} className="bg-[#1a1a1a] border border-[#2e2e2e] rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <i className={`ti ${item.icon} text-blue-400 text-sm`} />
                    <span className="text-[#555] text-[10px] uppercase tracking-wider font-semibold">
                      {item.label}
                    </span>
                  </div>
                  <div className="text-[#e0e0e0] text-xs font-bold">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-2 mb-4">
          {[
            { key: "info", label: "Personal Info", icon: "ti-user" },
            { key: "security", label: "Change Password", icon: "ti-lock" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all border cursor-pointer ${
                activeTab === tab.key
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-[#141414] text-[#888] border-[#252525] hover:text-white hover:border-[#383838]"
              }`}
            >
              <i className={`ti ${tab.icon} text-base`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Personal Info Tab ── */}
        {activeTab === "info" && (
          <div className="bg-[#141414] border border-[#252525] rounded-2xl p-6">

            <div className="mb-5 pb-4 border-b border-[#222]">
              <h2 className="text-white font-black text-base">Personal Information</h2>
              <p className="text-[#666] text-sm mt-1">Manage your account details below</p>
            </div>

            {/* Full Name */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[#ccc] text-sm font-bold">Full Name</label>
                {!editingName && (
                  <button
                    onClick={() => setEditingName(true)}
                    className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <i className="ti ti-pencil text-sm" />
                    Edit
                  </button>
                )}
              </div>

              {editingName ? (
                <div>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className={inputClass}
                    placeholder="Enter your full name"
                    autoFocus
                  />
                  <div className="flex gap-2 mt-2.5">
                    <button
                      onClick={handleUpdateName}
                      className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <i className="ti ti-check text-base" /> Save Changes
                    </button>
                    <button
                      onClick={() => { setEditingName(false); setNewName(user?.name); }}
                      className="px-5 bg-[#222] hover:bg-[#2c2c2c] text-[#aaa] hover:text-white text-sm font-bold py-2.5 rounded-xl border border-[#333] transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                /* Read-only name — white text clearly visible */
                <div className="bg-[#1e1e1e] border border-[#2e2e2e] rounded-xl px-4 py-3 text-white text-sm font-semibold">
                  {user?.name}
                </div>
              )}
            </div>

            {/* Email */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[#ccc] text-sm font-bold">Email Address</label>
                <span className="flex items-center gap-1 text-green-400 text-xs font-bold">
                  <i className="ti ti-circle-check text-sm" /> Verified
                </span>
              </div>
              <div className="bg-[#191919] border border-[#272727] rounded-xl px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <i className="ti ti-mail text-[#444] text-base" />
                  {/* email in clearly visible color */}
                  <span className="text-[#999] text-sm">{user?.email}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#3a3a3a] text-xs">
                  <i className="ti ti-lock text-sm" />
                  <span>Locked</span>
                </div>
              </div>
              <p className="text-[#444] text-xs mt-1.5 ml-1">Email address cannot be changed</p>
            </div>

            {/* Account Type */}
            <div>
              <label className="text-[#ccc] text-sm font-bold block mb-2">Account Type</label>
              <div className="bg-[#191919] border border-[#272727] rounded-xl px-4 py-3 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-950 border border-blue-900 rounded-xl flex items-center justify-center flex-shrink-0">
                  <i className={`ti ${user?.isAdmin ? "ti-shield" : "ti-user"} text-blue-400 text-base`} />
                </div>
                <div>
                  {/* role name — clearly white */}
                  <div className="text-white text-sm font-bold">
                    {user?.isAdmin ? "Administrator" : "Passenger"}
                  </div>
                  <div className="text-[#555] text-xs mt-0.5">
                    {user?.isAdmin ? "Full admin panel access" : "Can book and manage trips"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Security Tab ── */}
        {activeTab === "security" && (
          <div className="bg-[#141414] border border-[#252525] rounded-2xl p-6">

            <div className="mb-5 pb-4 border-b border-[#222]">
              <h2 className="text-white font-black text-base">Change Password</h2>
              <p className="text-[#666] text-sm mt-1">Choose a strong password to stay secure</p>
            </div>

            <Form form={passwordForm} onFinish={handleChangePassword} layout="vertical">
              {[
                {
                  name: "oldPassword", label: "Current Password",
                  placeholder: "Enter current password", icon: "ti-lock",
                  show: showOldPass, toggle: () => setShowOldPass(!showOldPass),
                },
                {
                  name: "newPassword", label: "New Password",
                  placeholder: "Min 6 characters", icon: "ti-lock-plus",
                  show: showNewPass, toggle: () => setShowNewPass(!showNewPass), min: 6,
                },
                {
                  name: "confirmPassword", label: "Confirm New Password",
                  placeholder: "Repeat new password", icon: "ti-lock-check",
                  show: showConfirmPass, toggle: () => setShowConfirmPass(!showConfirmPass),
                },
              ].map((field, i) => (
                <div key={i} className="mb-4">
                  <label className="text-[#ccc] text-sm font-bold block mb-2">{field.label}</label>
                  <Form.Item
                    name={field.name}
                    rules={[{
                      required: true,
                      min: field.min,
                      message: field.min ? `Minimum ${field.min} characters` : `Please enter ${field.label.toLowerCase()}`,
                    }]}
                    style={{ marginBottom: 0 }}
                  >
                    <div className="relative">
                      <i className={`ti ${field.icon} absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555] text-base pointer-events-none`} />
                      <input
                        type={field.show ? "text" : "password"}
                        placeholder={field.placeholder}
                        className={`${inputClass} pl-10 pr-11`}
                      />
                      <button
                        type="button"
                        onClick={field.toggle}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#555] hover:text-[#bbb] transition-colors cursor-pointer"
                      >
                        <i className={`ti ${field.show ? "ti-eye-off" : "ti-eye"} text-base`} />
                      </button>
                    </div>
                  </Form.Item>
                </div>
              ))}

              <button
                type="submit"
                className="w-full mt-2 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <i className="ti ti-lock-check text-base" />
                Update Password
              </button>
            </Form>

            {/* Tips */}
            <div className="mt-5 bg-[#191919] border border-[#272727] rounded-xl p-4">
              <div className="text-[#555] text-[11px] font-bold uppercase tracking-widest mb-3">
                Password Tips
              </div>
              {[
                "Use at least 8 characters",
                "Mix uppercase, lowercase and numbers",
                "Never share your password with anyone",
              ].map((tip, i) => (
                <div key={i} className="flex items-center gap-3 mb-2 last:mb-0">
                  <div className="w-5 h-5 bg-blue-950 border border-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="ti ti-check text-blue-400 text-[10px]" />
                  </div>
                  {/* tips text — clearly visible */}
                  <span className="text-[#aaa] text-sm">{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Profile;