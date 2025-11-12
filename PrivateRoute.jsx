// src/components/PrivateRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { authService } from "@/services/auth";

const PrivateRoute = ({ children }) => {
  const user = authService.getCurrentUser();

  if (!user) {
    // Not logged in, redirect to login
    return <Navigate to="/login/student" replace />;
  }

  return children;
};

export default PrivateRoute;
