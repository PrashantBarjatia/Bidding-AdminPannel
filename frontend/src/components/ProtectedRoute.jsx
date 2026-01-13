// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { getAuth } from "../auth";

// NOTE: App uses prop name `roles` so this accepts `roles`
export default function ProtectedRoute({ children, roles }) {
  const { token, role } = getAuth();

  if (!token) return <Navigate to="/login" replace />;
  if (roles && roles.includes(roles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
