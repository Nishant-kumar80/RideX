import React, { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { Modal, Row, Form, Col, message } from "antd";
import { axiosInstance } from "../helpers/axiosInstance";
import { HideLoading, ShowLoading } from "../redux/alertsSlice";

// ── Constants ─────────────────────────────────────────────────
const BUS_TYPES = [
  { value: "AC Seater",                 icon: "ti-armchair",    color: "text-blue-400"   },
  { value: "AC Sleeper",                icon: "ti-bed",         color: "text-purple-400" },
  { value: "Non-AC Seater",            icon: "ti-armchair",    color: "text-yellow-400" },
  { value: "Non-AC Sleeper",           icon: "ti-bed",         color: "text-orange-400" },
  { value: "Volvo AC",                 icon: "ti-bus",         color: "text-green-400"  },
  { value: "Mini Bus",                 icon: "ti-bus",         color: "text-pink-400"   },
  { value: "AC Seater + AC Sleeper",   icon: "ti-layout-rows", color: "text-cyan-400"   },
  { value: "Sleeper + Seater",         icon: "ti-layout-rows", color: "text-rose-400"   },
];

const SEAT_TYPE_OPTIONS = [
  "AC Seater","AC Sleeper","Non-AC Seater","Non-AC Sleeper",
  "Volvo AC Seater","Volvo AC Sleeper","Semi Sleeper","Seater","Sleeper",
];

const AMENITIES = [
  { value: "WiFi",             icon: "ti-wifi"          },
  { value: "Charging Point",   icon: "ti-plug"          },
  { value: "Water Bottle",     icon: "ti-bottle"        },
  { value: "Blanket & Pillow", icon: "ti-bed"           },
  { value: "Live Tracking",    icon: "ti-map-pin"       },
  { value: "Entertainment",    icon: "ti-device-tv"     },
  { value: "Toilet",           icon: "ti-shower-head"   },
  { value: "First Aid",        icon: "ti-first-aid-kit" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const HOURS = Array.from({ length: 12 }, (_, i) => String(i === 0 ? 12 : i).padStart(2, "0"));
const MINUTES = ["00","15","30","45"];

const emptyCategory = () => ({ type: "AC Seater", price: "", capacity: "" });

// ── Custom Date Picker ────────────────────────────────────────
function DatePicker({ value, onChange, minDate }) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(new Date().getMonth());
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minD = minDate ? new Date(minDate) : today;
  minD.setHours(0, 0, 0, 0);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();

  const handleDay = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    if (d < minD) return;
    const str = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    onChange(str);
    setOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const displayValue = value
    ? (() => {
        const [y, m, d] = value.split("-");
        return `${d} ${MONTHS[parseInt(m) - 1]} ${y}`;
      })()
    : null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full bg-[#1e1e1e] border border-[#333] text-sm rounded-xl px-3 py-2.5 outline-none focus:border-blue-500 transition-all flex items-center gap-2 cursor-pointer hover:border-[#444]"
      >
        <i className="ti ti-calendar text-blue-400 text-base flex-shrink-0" />
        <span className={displayValue ? "text-white font-semibold" : "text-[#555]"}>
          {displayValue || "Select date"}
        </span>
        <i className="ti ti-chevron-down text-[#444] text-xs ml-auto" />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 z-[9999] bg-[#1a1a1a] border border-[#2e2e2e] rounded-2xl shadow-2xl p-4 w-72">

          {/* Month/Year nav */}
          <div className="flex items-center justify-between mb-4">
            <button type="button" onClick={prevMonth}
              className="w-7 h-7 rounded-lg bg-[#252525] border border-[#333] flex items-center justify-center text-[#888] hover:text-white hover:bg-[#2e2e2e] transition-all cursor-pointer">
              <i className="ti ti-chevron-left text-sm" />
            </button>
            <div className="text-white font-bold text-sm">
              {MONTHS[viewMonth]} {viewYear}
            </div>
            <button type="button" onClick={nextMonth}
              className="w-7 h-7 rounded-lg bg-[#252525] border border-[#333] flex items-center justify-center text-[#888] hover:text-white hover:bg-[#2e2e2e] transition-all cursor-pointer">
              <i className="ti ti-chevron-right text-sm" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => (
              <div key={d} className="text-center text-[#444] text-[10px] font-semibold py-1">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
              const d = new Date(viewYear, viewMonth, day);
              const isDisabled = d < minD;
              const isSelected = value === `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const isToday = d.toDateString() === new Date().toDateString();
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDay(day)}
                  disabled={isDisabled}
                  className={`w-full aspect-square rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center
                    ${isDisabled ? "text-[#333] cursor-not-allowed" :
                      isSelected ? "bg-blue-600 text-white" :
                      isToday ? "bg-blue-950 text-blue-400 border border-blue-900" :
                      "text-[#ccc] hover:bg-[#2a2a2a] hover:text-white"
                    }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Today button */}
          <button type="button"
            onClick={() => {
              const t = new Date();
              const str = `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
              onChange(str);
              setOpen(false);
            }}
            className="w-full mt-3 py-2 rounded-xl bg-[#252525] border border-[#333] text-[#888] hover:text-white hover:bg-[#2e2e2e] text-xs font-semibold transition-all cursor-pointer"
          >
            Today
          </button>
        </div>
      )}
    </div>
  );
}

// ── Custom Time Picker ────────────────────────────────────────
function TimePicker({ value, onChange, placeholder = "Select time" }) {
  const [open, setOpen] = useState(false);
  const [period, setPeriod] = useState("AM");
  const [hour, setHour] = useState("12");
  const [minute, setMinute] = useState("00");
  const ref = useRef();

  // Parse existing value (HH:mm 24h format)
  useEffect(() => {
    if (value) {
      const [h, m] = value.split(":");
      const hNum = parseInt(h);
      if (hNum === 0) { setHour("12"); setPeriod("AM"); }
      else if (hNum < 12) { setHour(String(hNum).padStart(2, "0")); setPeriod("AM"); }
      else if (hNum === 12) { setHour("12"); setPeriod("PM"); }
      else { setHour(String(hNum - 12).padStart(2, "0")); setPeriod("PM"); }
      setMinute(m);
    }
  }, [value]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleConfirm = (h, m, p) => {
    let h24 = parseInt(h);
    if (p === "AM" && h24 === 12) h24 = 0;
    else if (p === "PM" && h24 !== 12) h24 += 12;
    onChange(`${String(h24).padStart(2, "0")}:${m}`);
    setOpen(false);
  };

  const displayValue = value
    ? (() => {
        const [h, m] = value.split(":");
        const hNum = parseInt(h);
        const p = hNum >= 12 ? "PM" : "AM";
        const h12 = hNum === 0 ? 12 : hNum > 12 ? hNum - 12 : hNum;
        return `${String(h12).padStart(2, "0")}:${m} ${p}`;
      })()
    : null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full bg-[#1e1e1e] border border-[#333] text-sm rounded-xl px-3 py-2.5 outline-none focus:border-blue-500 transition-all flex items-center gap-2 cursor-pointer hover:border-[#444]"
      >
        <i className="ti ti-clock text-blue-400 text-base flex-shrink-0" />
        <span className={displayValue ? "text-white font-semibold" : "text-[#555]"}>
          {displayValue || placeholder}
        </span>
        <i className="ti ti-chevron-down text-[#444] text-xs ml-auto" />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 z-[9999] bg-[#1a1a1a] border border-[#2e2e2e] rounded-2xl shadow-2xl p-4 w-64">

          <div className="text-white text-xs font-bold mb-3 text-center">Select Time</div>

          {/* AM/PM toggle */}
          <div className="flex gap-2 mb-4">
            {["AM", "PM"].map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  period === p
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-[#252525] text-[#666] border-[#333] hover:text-white hover:bg-[#2e2e2e]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Hour selection */}
          <div className="mb-3">
            <div className="text-[#555] text-[10px] uppercase tracking-widest mb-2">Hour</div>
            <div className="grid grid-cols-4 gap-1.5">
              {HOURS.map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHour(h)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    hour === h
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-[#252525] text-[#888] border-[#333] hover:text-white hover:bg-[#2e2e2e]"
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {/* Minute selection */}
          <div className="mb-4">
            <div className="text-[#555] text-[10px] uppercase tracking-widest mb-2">Minute</div>
            <div className="grid grid-cols-4 gap-1.5">
              {MINUTES.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMinute(m)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    minute === m
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-[#252525] text-[#888] border-[#333] hover:text-white hover:bg-[#2e2e2e]"
                  }`}
                >
                  :{m}
                </button>
              ))}
            </div>
          </div>

          {/* Preview + Confirm */}
          <div className="bg-[#111] border border-[#2a2a2a] rounded-xl px-3 py-2.5 mb-3 flex items-center justify-center gap-2">
            <i className="ti ti-clock text-blue-400 text-sm" />
            <span className="text-white font-black text-lg">{hour}:{minute}</span>
            <span className="text-blue-400 font-bold text-sm">{period}</span>
          </div>

          <button
            type="button"
            onClick={() => handleConfirm(hour, minute, period)}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <i className="ti ti-check text-sm" />
            Confirm Time
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main BusForm Component ────────────────────────────────────
function BusForm({ showBusForm, setShowBusForm, type = "add", getData, selectedBus, setSelectedBus }) {
  const dispatch = useDispatch();
  const [cities, setCities] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedBusType, setSelectedBusType] = useState("");
  const [seatCategories, setSeatCategories] = useState([emptyCategory()]);

  // Custom picker states
  const [journeyDate, setJourneyDate] = useState("");
  const [departure, setDeparture] = useState("");
  const [arrival, setArrival] = useState("");

  const [form] = Form.useForm();

  useEffect(() => {
    axiosInstance.get("/api/cities/get-all-cities").then((r) => setCities(r.data.data));
  }, []);

  useEffect(() => {
    if (selectedBus) {
      form.setFieldsValue(selectedBus);
      setSelectedAmenities(selectedBus.amenities || []);
      setSelectedBusType(selectedBus.busType || "");
      setJourneyDate(selectedBus.journeyDate || "");
      setDeparture(selectedBus.departure || "");
      setArrival(selectedBus.arrival || "");
      setSeatCategories(
        selectedBus.seatCategories?.length
          ? selectedBus.seatCategories.map((c) => ({ type: c.type, price: c.price, capacity: c.capacity }))
          : [emptyCategory()]
      );
    } else {
      form.resetFields();
      setSelectedAmenities([]);
      setSelectedBusType("");
      setJourneyDate("");
      setDeparture("");
      setArrival("");
      setSeatCategories([emptyCategory()]);
    }
  }, [selectedBus, form]);

  const toggleAmenity = (value) =>
    setSelectedAmenities((prev) =>
      prev.includes(value) ? prev.filter((a) => a !== value) : [...prev, value]
    );

  const handleBusTypeSelect = (value) => {
    setSelectedBusType(value);
    form.setFieldValue("busType", value);
  };

  const updateCategory = (index, field, value) =>
    setSeatCategories((prev) => prev.map((cat, i) => (i === index ? { ...cat, [field]: value } : cat)));

  const addCategory = () => {
    if (seatCategories.length >= 6) { message.warning("Maximum 6 seat categories allowed"); return; }
    setSeatCategories((prev) => [...prev, emptyCategory()]);
  };

  const removeCategory = (index) => {
    if (seatCategories.length === 1) { message.warning("At least one seat category is required"); return; }
    setSeatCategories((prev) => prev.filter((_, i) => i !== index));
  };

  const onFinish = async (values) => {
    if (!selectedBusType) { message.error("Please select a bus type"); return; }
    if (!journeyDate) { message.error("Please select journey date"); return; }
    if (!departure) { message.error("Please select departure time"); return; }
    if (!arrival) { message.error("Please select arrival time"); return; }

    for (let i = 0; i < seatCategories.length; i++) {
      const c = seatCategories[i];
      if (!c.type || !c.price || !c.capacity) {
        message.error(`Please fill all fields for seat category ${i + 1}`);
        return;
      }
    }

    const totalCapacity = seatCategories.reduce((s, c) => s + Number(c.capacity || 0), 0);
    const basePrice = Math.min(...seatCategories.map((c) => Number(c.price)));

    try {
      dispatch(ShowLoading());
      const payload = {
        ...values,
        busType: selectedBusType,
        amenities: selectedAmenities,
        journeyDate,
        departure,
        arrival,
        seatCategories: seatCategories.map((c) => ({
          type: c.type,
          price: Number(c.price),
          capacity: Number(c.capacity),
          seatsBooked: [],
        })),
        capacity: totalCapacity,
        price: basePrice,
      };

      const response = type === "add"
        ? await axiosInstance.post("/api/buses/add-bus", payload)
        : await axiosInstance.put(`/api/buses/${selectedBus._id}`, payload);

      dispatch(HideLoading());
      if (response.data.success) {
        message.success(response.data.message);
        getData();
        handleClose();
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      dispatch(HideLoading());
      message.error(error.response?.data?.message || error.message);
    }
  };

  const handleClose = () => {
    setSelectedBus(null);
    setShowBusForm(false);
    setSelectedAmenities([]);
    setSelectedBusType("");
    setJourneyDate("");
    setDeparture("");
    setArrival("");
    setSeatCategories([emptyCategory()]);
    form.resetFields();
  };

  const inputClass = "w-full bg-[#1e1e1e] border border-[#333] text-white text-sm rounded-xl px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder-[#555]";
  const labelClass = "block text-[#aaa] text-[11px] font-semibold uppercase tracking-widest mb-1.5";
  const sectionClass = "flex items-center gap-2 text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-3";
  const divider = <div className="border-t border-[#222] my-4" />;
  const totalSeats = seatCategories.reduce((s, c) => s + Number(c.capacity || 0), 0);

  return (
    <Modal
      width={780}
      title={
        <div className="flex items-center gap-3 py-0.5">
          <div className="w-9 h-9 bg-blue-950 border border-blue-900 rounded-xl flex items-center justify-center flex-shrink-0">
            <i className="ti ti-bus text-blue-400 text-lg" />
          </div>
          <div>
            <div className="text-white font-bold text-base">{type === "add" ? "Add New Bus" : "Update Bus"}</div>
            <div className="text-[#555] text-xs font-normal mt-0.5">{type === "add" ? "Fill in all details" : "Edit the bus details below"}</div>
          </div>
        </div>
      }
      open={showBusForm}
      onCancel={handleClose}
      footer={false}
      maskClosable={false}
      keyboard={false}
      styles={{
        content: { background: "#111", border: "1px solid #1c1c1c", borderRadius: "16px", padding: "0" },
        header: { background: "#111", borderBottom: "1px solid #1c1c1c", padding: "18px 24px", margin: "0" },
        body: { background: "#111", padding: "20px 24px 24px", maxHeight: "80vh", overflowY: "auto" },
        mask: { backdropFilter: "blur(4px)", background: "rgba(0,0,0,0.75)" },
      }}
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>

        {/* BASIC INFO */}
        <div className={sectionClass}><i className="ti ti-info-circle text-sm" /> Basic info</div>
        <Row gutter={[12, 0]}>
          <Col span={24}>
            <Form.Item label={<span className={labelClass}>Bus Name</span>} name="name" rules={[{ required: true, message: "Required" }]}>
              <input type="text" className={inputClass} placeholder="e.g. RideX Express" />
            </Form.Item>
          </Col>
          <Col lg={12} xs={24}>
            <Form.Item label={<span className={labelClass}>Bus Number</span>} name="busNumber" rules={[{ required: true, message: "Required" }]}>
              <input type="number" className={inputClass} placeholder="e.g. 101" />
            </Form.Item>
          </Col>
          <Col lg={12} xs={24}>
            <Form.Item label={<span className={labelClass}>Status</span>} name="status" rules={[{ required: true, message: "Required" }]}>
              <select className={inputClass}>
                <option value="Yet to start">Yet to start</option>
                <option value="Running">Running</option>
                <option value="Completed">Completed</option>
              </select>
            </Form.Item>
          </Col>
        </Row>

        {divider}

        {/* BUS TYPE */}
        <div className={sectionClass}>
          <i className="ti ti-bus text-sm" /> Bus type
          {selectedBusType && <span className="ml-auto text-[10px] text-blue-400 font-bold normal-case tracking-normal">Selected: {selectedBusType}</span>}
        </div>
        <Form.Item name="busType" style={{ display: "none" }}><input type="hidden" /></Form.Item>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2">
          {BUS_TYPES.map((bt) => {
            const isSelected = selectedBusType === bt.value;
            return (
              <div key={bt.value} onClick={() => handleBusTypeSelect(bt.value)}
                className={`flex items-center gap-2 px-3 py-3 rounded-xl border cursor-pointer transition-all select-none ${isSelected ? "bg-blue-950 border-blue-500 text-white" : "bg-[#1a1a1a] border-[#2a2a2a] text-[#666] hover:border-[#444] hover:text-[#aaa]"}`}>
                <i className={`ti ${bt.icon} text-base ${isSelected ? "text-blue-400" : bt.color} opacity-80`} />
                <span className="text-xs font-semibold">{bt.value}</span>
                {isSelected && <i className="ti ti-check text-blue-400 text-xs ml-auto" />}
              </div>
            );
          })}
        </div>

        {divider}

        {/* ROUTE */}
        <div className={sectionClass}><i className="ti ti-route text-sm" /> Route</div>
        <Row gutter={[12, 0]}>
          <Col lg={12} xs={24}>
            <Form.Item label={<span className={labelClass}>From</span>} name="from" rules={[{ required: true, message: "Required" }]}>
              <select className={inputClass}>
                <option value="">Select city</option>
                {cities.map((c, i) => <option key={i} value={c.ville}>{c.ville}</option>)}
              </select>
            </Form.Item>
          </Col>
          <Col lg={12} xs={24}>
            <Form.Item label={<span className={labelClass}>To</span>} name="to" rules={[{ required: true, message: "Required" }]}>
              <select className={inputClass}>
                <option value="">Select city</option>
                {cities.map((c, i) => <option key={i} value={c.ville}>{c.ville}</option>)}
              </select>
            </Form.Item>
          </Col>
        </Row>

        {divider}

        {/* SCHEDULE — Custom Pickers */}
        <div className={sectionClass}><i className="ti ti-clock text-sm" /> Schedule</div>
        <Row gutter={[12, 0]}>
          <Col lg={8} xs={24}>
            <div className="mb-3">
              <label className={labelClass}>Journey Date</label>
              <DatePicker
                value={journeyDate}
                onChange={setJourneyDate}
                minDate={new Date().toISOString().split("T")[0]}
              />
              {journeyDate && (
                <div className="mt-1.5 flex items-center gap-1">
                  <i className="ti ti-circle-check text-green-400 text-xs" />
                  <span className="text-green-400 text-xs">
                    {(() => { const [y,m,d] = journeyDate.split("-"); return `${d} ${MONTHS[parseInt(m)-1]} ${y}`; })()}
                  </span>
                </div>
              )}
            </div>
          </Col>
          <Col lg={8} xs={24}>
            <div className="mb-3">
              <label className={labelClass}>Departure Time</label>
              <TimePicker
                value={departure}
                onChange={setDeparture}
                placeholder="Select departure"
              />
              {departure && (
                <div className="mt-1.5 flex items-center gap-1">
                  <i className="ti ti-circle-check text-green-400 text-xs" />
                  <span className="text-green-400 text-xs">
                    {(() => { const [h,m]=departure.split(":"); const hn=parseInt(h); const p=hn>=12?"PM":"AM"; const h12=hn===0?12:hn>12?hn-12:hn; return `${String(h12).padStart(2,"0")}:${m} ${p}`; })()}
                  </span>
                </div>
              )}
            </div>
          </Col>
          <Col lg={8} xs={24}>
            <div className="mb-3">
              <label className={labelClass}>Arrival Time</label>
              <TimePicker
                value={arrival}
                onChange={setArrival}
                placeholder="Select arrival"
              />
              {arrival && (
                <div className="mt-1.5 flex items-center gap-1">
                  <i className="ti ti-circle-check text-green-400 text-xs" />
                  <span className="text-green-400 text-xs">
                    {(() => { const [h,m]=arrival.split(":"); const hn=parseInt(h); const p=hn>=12?"PM":"AM"; const h12=hn===0?12:hn>12?hn-12:hn; return `${String(h12).padStart(2,"0")}:${m} ${p}`; })()}
                  </span>
                </div>
              )}
            </div>
          </Col>
        </Row>

        {divider}

        {/* SEAT CATEGORIES */}
        <div className={sectionClass}>
          <i className="ti ti-armchair text-sm" /> Seat categories & pricing
          <span className="ml-auto text-[10px] text-[#555] normal-case tracking-normal">
            Total: <span className="text-white font-bold">{totalSeats}</span> seats
          </span>
        </div>
        <div className="text-[#555] text-xs mb-3">Add seat types with their own price and capacity.</div>
        <div className="flex flex-col gap-3 mb-3">
          {seatCategories.map((cat, index) => (
            <div key={index} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-blue-950 border border-blue-900 rounded-md flex items-center justify-center">
                    <span className="text-blue-400 text-[10px] font-bold">{index + 1}</span>
                  </div>
                  <span className="text-white text-xs font-bold">Seat Category {index + 1}</span>
                </div>
                <button type="button" onClick={() => removeCategory(index)}
                  className="w-6 h-6 rounded-lg bg-red-950/40 border border-red-900/40 flex items-center justify-center text-red-400 hover:bg-red-900/50 transition-all cursor-pointer">
                  <i className="ti ti-trash text-[10px]" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Seat Type</label>
                  <select value={cat.type} onChange={(e) => updateCategory(index, "type", e.target.value)} className={inputClass}>
                    {SEAT_TYPE_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Price per seat (₹)</label>
                  <input type="number" value={cat.price} onChange={(e) => updateCategory(index, "price", e.target.value)} className={inputClass} placeholder="e.g. 800" />
                </div>
                <div>
                  <label className={labelClass}>Number of seats</label>
                  <input type="number" value={cat.capacity} onChange={(e) => updateCategory(index, "capacity", e.target.value)} className={inputClass} placeholder="e.g. 30" />
                </div>
              </div>
              {cat.price && cat.capacity && (
                <div className="mt-3">
                  <span className="bg-blue-950/40 border border-blue-900/30 rounded-lg px-3 py-1.5 inline-flex items-center gap-2">
                    <i className={`ti ${cat.type.includes("Sleeper") ? "ti-bed" : "ti-armchair"} text-blue-400 text-xs`} />
                    <span className="text-blue-300 text-xs font-semibold">{cat.type}</span>
                    <span className="text-[#333] text-xs">·</span>
                    <span className="text-white text-xs font-bold">₹{cat.price}/seat</span>
                    <span className="text-[#333] text-xs">·</span>
                    <span className="text-[#555] text-xs">{cat.capacity} seats</span>
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
        <button type="button" onClick={addCategory}
          className="w-full py-3 rounded-xl border border-dashed border-[#2a2a2a] text-[#555] hover:text-blue-400 hover:border-blue-900/50 hover:bg-blue-950/10 transition-all text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer mb-1">
          <i className="ti ti-plus text-sm" /> Add another seat category
        </button>

        {divider}

        {/* AMENITIES */}
        <div className={sectionClass}>
          <i className="ti ti-stars text-sm" /> Amenities & services
          {selectedAmenities.length > 0 && <span className="ml-auto text-[10px] text-blue-400 font-bold normal-case tracking-normal">{selectedAmenities.length} selected</span>}
        </div>
        <div className="text-[#555] text-xs mb-3">Select all services available on this bus</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {AMENITIES.map((amenity) => {
            const isChecked = selectedAmenities.includes(amenity.value);
            return (
              <div key={amenity.value} onClick={() => toggleAmenity(amenity.value)}
                className={`flex items-center gap-2.5 px-3 py-3 rounded-xl border cursor-pointer transition-all select-none ${isChecked ? "bg-blue-950 border-blue-500" : "bg-[#1a1a1a] border-[#252525] hover:border-[#383838]"}`}>
                <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border ${isChecked ? "bg-blue-600 border-blue-600" : "bg-[#111] border-[#333]"}`}>
                  {isChecked && <i className="ti ti-check text-white text-[10px]" />}
                </div>
                <i className={`ti ${amenity.icon} text-sm ${isChecked ? "text-blue-400" : "text-[#444]"}`} />
                <span className={`text-xs font-semibold ${isChecked ? "text-white" : "text-[#666]"}`}>{amenity.value}</span>
              </div>
            );
          })}
        </div>

        {/* FOOTER */}
        <div className="border-t border-[#1c1c1c] mt-5 pt-4 flex justify-end gap-2.5">
          <button type="button" onClick={handleClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#666] bg-[#1a1a1a] border border-[#2a2a2a] hover:text-white hover:border-[#444] transition-all cursor-pointer">
            Cancel
          </button>
          <button type="submit"
            className="px-7 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all flex items-center gap-2 cursor-pointer">
            <i className="ti ti-device-floppy text-base" />
            {type === "add" ? "Add Bus" : "Update Bus"}
          </button>
        </div>

      </Form>
    </Modal>
  );
}

export default BusForm;