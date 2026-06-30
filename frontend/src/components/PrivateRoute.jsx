import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="container">Loading...</div>; // Or a more complex spinner
  }

  if (user && allowedRoles.includes(user.role)) {
    return <Outlet />; // Render child routes if authorized
  } else if (user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />; // User logged in but unauthorized role
  } else {
    return <Navigate to="/auth" replace />; // Not logged in
  }
};

export default PrivateRoute;
