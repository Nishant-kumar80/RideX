import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function PublicRoute({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user?.isAdmin) {
        navigate("/admin/buses");
      } else {
        navigate("/bookings");
      }
    }
  }, [navigate]);

  return <div>{children}</div>;
}

export default PublicRoute;