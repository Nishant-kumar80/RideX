import React from "react";
import logo from "../assets/img/logo.png";

function Loader() {
  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 flex flex-col justify-center items-center bg-[#0a0a0a] z-[10000] gap-5">
      <img src={logo} alt="RideX" className="w-14 h-14 rounded-2xl object-cover" />
      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <span className="text-[#444] text-sm">Loading...</span>
    </div>
  );
}

export default Loader;