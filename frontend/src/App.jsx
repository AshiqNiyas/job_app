import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Auth from "./pages/Auth";
import JobSeekerDashboard from "./pages/JobSeekerDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import JobDetails from "./pages/JobDetails";
import Home from "./pages/Home";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <main style={{ flexGrow: 1, padding: "20px 0" }}>
          {" "}
          {/* Added main for content area */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/jobs/:id" element={<JobDetails />} />

            {/* Protected Routes */}
            <Route element={<PrivateRoute allowedRoles={["jobseeker"]} />}>
              <Route
                path="/jobseeker/dashboard"
                element={<JobSeekerDashboard />}
              />
            </Route>

            <Route element={<PrivateRoute allowedRoles={["employer"]} />}>
              <Route
                path="/employer/dashboard"
                element={<EmployerDashboard />}
              />
            </Route>

            {/* Catch-all for 404 */}
            <Route
              path="*"
              element={
                <div className="container">
                  <h1>404 Not Found</h1>
                </div>
              }
            />
          </Routes>
        </main>
      </AuthProvider>
    </Router>
  );
}

export default App;
