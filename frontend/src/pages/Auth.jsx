import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("jobseeker");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { login, register, user, error, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === "jobseeker") {
        navigate("/jobseeker/dashboard");
      } else if (user.role === "employer") {
        navigate("/employer/dashboard");
      } else {
        navigate("/");
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      await login(email, password);
    } else {
      if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
      }
      await register(name, email, password, role);
    }
  };

  return (
    <div className="container flex justify-center items-center min-h-[calc(100vh-6rem)] py-6">
      {" "}
      {/* Adjusted min-height and padding */}
      <div className="card w-full max-w-md p-7">
        {" "}
        {/* Adjusted padding */}
        <h2 className="text-2xl font-bold text-center mb-6 text-indigo-400">
          {isLogin ? "Login" : "Register"}
        </h2>{" "}
        {/* Smaller title, mb-6 */}
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {!isLogin && (
            <>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required={!isLogin}
                />
              </div>
              <div className="form-group">
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="jobseeker">Job Seeker</option>
                  <option value="employer">Employer</option>
                </select>
              </div>
            </>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-5"
          >
            {" "}
            {/* Adjusted margin */}
            {loading ? "Loading..." : isLogin ? "Login" : "Register"}
          </button>
        </form>
        <p className="text-center mt-6 text-gray-400 text-sm">
          {" "}
          {/* Smaller text, adjusted margin */}
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
