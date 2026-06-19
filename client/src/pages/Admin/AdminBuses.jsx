import React, { useEffect, useState, useCallback } from "react";
import BusForm from "../../components/BusForm";
import { HideLoading, ShowLoading } from "../../redux/alertsSlice";
import { useDispatch } from "react-redux";
import { axiosInstance } from "../../helpers/axiosInstance";
import { message } from "antd";
import { Helmet } from "react-helmet-async";
import moment from "moment";

function AdminBuses() {
  const dispatch = useDispatch();
  const [showBusForm, setShowBusForm] = useState(false);
  const [buses, setBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);

  const getBuses = useCallback(async () => {
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.post("/api/buses/get-all-buses", {});
      dispatch(HideLoading());
      if (response.data.success) setBuses(response.data.data);
      else message.error(response.data.message);
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.message);
    }
  }, [dispatch]);

  const deleteBus = async (_id) => {
    if (!window.confirm("Are you sure you want to delete this bus?")) return;
    try {
      dispatch(ShowLoading());
      const response = await axiosInstance.delete(`/api/buses/${_id}`);
      dispatch(HideLoading());
      if (response.data.success) { message.success(response.data.message); getBuses(); }
      else message.error(response.data.message);
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.message);
    }
  };

  useEffect(() => { getBuses(); }, [getBuses]);

  const getStatusStyle = (status) => {
    if (status === "Completed") return "bg-[#1a1a1a] text-[#555] border-[#222]";
    if (status === "Running") return "bg-yellow-950 text-yellow-400 border-yellow-900";
    return "bg-green-950 text-green-400 border-green-900";
  };

  const BUS_TYPE_COLORS = {
    "AC Seater":              "text-blue-400",
    "AC Sleeper":             "text-purple-400",
    "Non-AC Seater":          "text-yellow-400",
    "Non-AC Sleeper":         "text-orange-400",
    "Volvo AC":               "text-green-400",
    "Mini Bus":               "text-pink-400",
    "AC Seater + AC Sleeper": "text-cyan-400",
    "Sleeper + Seater":       "text-rose-400",
  };

  return (
    <>
      <Helmet><title>RideX — Buses</title></Helmet>

      <div className="min-h-screen bg-[#0a0a0a] p-5">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-white font-black text-2xl">Buses</h1>
            <p className="text-[#444] text-sm mt-1">{buses.length} buses total</p>
          </div>
          <button
            onClick={() => { setSelectedBus(null); setShowBusForm(true); }}
            className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer">
            <i className="ti ti-plus text-base" />
            Add Bus
          </button>
        </div>

        {/* Bus Cards — card layout instead of table for better category display */}
        {buses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-14 h-14 bg-[#111] border border-[#1c1c1c] rounded-2xl flex items-center justify-center">
              <i className="ti ti-bus-off text-[#333] text-2xl" />
            </div>
            <div className="text-[#444] text-sm">No buses added yet</div>
            <button onClick={() => setShowBusForm(true)}
              className="text-blue-500 text-xs hover:text-blue-400 transition-colors cursor-pointer">
              Add your first bus →
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {buses.map((bus) => {
              const hasCategories = bus.seatCategories?.length > 0;
              const totalAvailable = hasCategories
                ? bus.seatCategories.reduce((s, c) => s + c.capacity - (c.seatsBooked?.length || 0), 0)
                : (bus.capacity || 0) - (bus.seatsBooked?.length || 0);
              const totalCapacity = hasCategories
                ? bus.seatCategories.reduce((s, c) => s + c.capacity, 0)
                : bus.capacity || 0;
              const typeColor = BUS_TYPE_COLORS[bus.busType] || "text-blue-400";

              return (
                <div key={bus._id}
                  className="bg-[#111] border border-[#1c1c1c] rounded-2xl p-5 hover:border-[#2a2a2a] transition-all">
                  <div className="flex flex-col md:flex-row md:items-start gap-4">

                    {/* Bus Info */}
                    <div className="flex items-start gap-3 md:w-64">
                      <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center flex-shrink-0">
                        <i className="ti ti-bus text-blue-400 text-xl" />
                      </div>
                      <div>
                        <div className="text-white font-bold text-sm">{bus.name}</div>
                        <div className="text-[#444] text-[10px]">#{bus.busNumber}</div>
                        {bus.busType && (
                          <div className={`text-[10px] font-semibold mt-0.5 ${typeColor}`}>{bus.busType}</div>
                        )}
                        <span className={`inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full border mt-1 ${getStatusStyle(bus.status)}`}>
                          {bus.status}
                        </span>
                      </div>
                    </div>

                    {/* Route + Date */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="text-center">
                          <div className="text-white font-bold text-sm">
                            {moment(bus.departure, "HH:mm").format("hh:mm A")}
                          </div>
                          <div className="text-[#555] text-xs">{bus.from}</div>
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
                            {moment(bus.arrival, "HH:mm").format("hh:mm A")}
                          </div>
                          <div className="text-[#555] text-xs">{bus.to}</div>
                        </div>
                      </div>
                      <div className="text-[#444] text-xs">
                        📅 {moment(bus.journeyDate).format("DD MMM YYYY")}
                      </div>

                      {/* ✅ Seat categories */}
                      {hasCategories ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {bus.seatCategories.map((cat) => {
                            const avail = cat.capacity - (cat.seatsBooked?.length || 0);
                            return (
                              <div key={cat.type}
                                className="bg-[#1a1a1a] border border-[#222] rounded-lg px-3 py-2">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <i className={`ti ${cat.type.toLowerCase().includes("sleeper") ? "ti-bed" : "ti-armchair"} text-blue-400 text-xs`} />
                                  <span className="text-[#aaa] text-xs font-semibold">{cat.type}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-blue-400 text-xs font-black">₹{cat.price}</span>
                                  <span className="text-[#333] text-xs">·</span>
                                  <span className={`text-xs font-semibold ${avail <= 3 ? "text-red-400" : "text-green-400"}`}>
                                    {avail}/{cat.capacity} left
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center gap-3">
                          <span className="text-blue-400 text-sm font-bold">₹{bus.price}</span>
                          <span className="text-[#444] text-xs">{totalAvailable}/{totalCapacity} seats left</span>
                        </div>
                      )}

                      {/* Amenities */}
                      {bus.amenities?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {bus.amenities.map((a) => (
                            <span key={a} className="bg-[#1a1a1a] border border-[#222] text-[#444] text-[9px] px-2 py-0.5 rounded-full">
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex md:flex-col items-center gap-2">
                      <button
                        onClick={() => { setSelectedBus(bus); setShowBusForm(true); }}
                        className="w-8 h-8 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center text-[#555] hover:text-blue-400 hover:border-blue-900 hover:bg-blue-950 transition-all cursor-pointer"
                        title="Edit">
                        <i className="ti ti-pencil text-sm" />
                      </button>
                      <button
                        onClick={() => deleteBus(bus._id)}
                        className="w-8 h-8 bg-[#161616] border border-[#222] rounded-lg flex items-center justify-center text-[#555] hover:text-red-400 hover:border-red-900 hover:bg-red-950 transition-all cursor-pointer"
                        title="Delete">
                        <i className="ti ti-trash text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showBusForm && (
        <BusForm
          showBusForm={showBusForm}
          setShowBusForm={setShowBusForm}
          type={selectedBus ? "edit" : "add"}
          selectedBus={selectedBus}
          setSelectedBus={setSelectedBus}
          getData={getBuses}
        />
      )}
    </>
  );
}

export default AdminBuses;