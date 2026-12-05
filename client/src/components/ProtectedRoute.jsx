import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

/**
 * ProtectedRoute — Guards routes by authentication and optional role check.
 *
 * Props:
 *   children     — the page component to render
 *   allowedRole  — "Borrower" | "Librarian" | undefined (undefined = any authenticated user)
 */
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user } = useSelector((state) => state.user);

  // 1. Not logged in → go to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Role mismatch → redirect to their correct home
  if (allowedRole && user.role !== allowedRole) {
    if (user.role === "Librarian") {
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      return <Navigate to="/books" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
