import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <nav className="bg-gray-800 py-4 shadow-md border-b border-gray-700">
      {" "}
      {/* Softer shadow, consistent py */}
      <div className="container flex justify-between items-center">
        <Link
          to="/"
          className="text-white text-2xl font-bold tracking-wide hover:text-indigo-400 transition-colors duration-200"
        >
          {" "}
          {/* Smaller text, bold */}
          Job Portal
        </Link>
        <div className="flex items-center space-x-3 sm:space-x-4">
          {" "}
          {/* Adjusted spacing */}
          {user ? (
            <>
              {user.role === "jobseeker" && (
                <Link
                  to="/jobseeker/dashboard"
                  className="text-gray-300 hover:text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  {" "}
                  {/* Smaller padding */}
                  My Dashboard
                </Link>
              )}
              {user.role === "employer" && (
                <Link
                  to="/employer/dashboard"
                  className="text-gray-300 hover:text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  {" "}
                  {/* Smaller padding */}
                  My Dashboard
                </Link>
              )}
              <span className="text-gray-400 text-sm hidden sm:block">
                Welcome, {user.name}!
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-200" // Smaller padding
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
            >
              {" "}
              {/* Smaller padding */}
              Login / Register
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
