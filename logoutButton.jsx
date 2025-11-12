// src/components/LogoutButton.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "@/services/auth";

const LogoutButton = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout(); // clears localStorage
    navigate("/login/student"); // redirect to login page
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
    >
      Logout
    </button>
  );
};

export default LogoutButton;
