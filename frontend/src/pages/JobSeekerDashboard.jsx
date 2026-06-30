import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const JobSeekerDashboard = () => {
  const { user, setUser, error: authError } = useContext(AuthContext);
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    skills: "",
    education: "",
    workExperience: "",
    password: "",
    confirmPassword: "",
  });
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profileMessage, setProfileMessage] = useState(null);

  useEffect(() => {
    const fetchProfileAndApplications = async () => {
      if (!user || user.role !== "jobseeker") return;

      setLoading(true);
      setError(null);

      // Fetch profile
      try {
        const { data: profile } = await axios.get(`${API_URL}/auth/profile`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setProfileData({
          name: profile.name,
          email: profile.email,
          skills: profile.skills?.join(", ") || "",
          education: profile.education?.join(", ") || "",
          workExperience: profile.workExperience?.join(", ") || "",
          password: "",
          confirmPassword: "",
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch profile");
      }

      // Fetch applications
      try {
        const { data: apps } = await axios.get(
          `${API_URL}/applications/myapplications`,
          {
            headers: { Authorization: `Bearer ${user.token}` },
          }
        );
        setApplications(apps);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch applications");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndApplications();
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMessage(null);
    setError(null);

    if (profileData.password !== profileData.confirmPassword) {
      return setError("Passwords do not match");
    }

    const updatePayload = {
      name: profileData.name,
      email: profileData.email,
      skills: profileData.skills
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== ""),
      education: profileData.education
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== ""),
      workExperience: profileData.workExperience
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== ""),
    };

    if (profileData.password) {
      updatePayload.password = profileData.password;
    }

    try {
      const { data } = await axios.put(
        `${API_URL}/auth/profile`,
        updatePayload,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      setUser(data); // Update user context with new data/token
      localStorage.setItem("userInfo", JSON.stringify(data)); // Also update localStorage
      setProfileMessage("Profile updated successfully!");
      setProfileData((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
      })); // Clear password fields
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    }
  };

  if (loading) {
    return (
      <div className="container text-center text-gray-400 text-lg">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="text-4xl font-extrabold text-center mb-10 text-white">
        Job Seeker Dashboard
      </h1>
      {authError && <div className="alert alert-danger">{authError}</div>}

      <div className="card mb-12">
        <h2 className="text-3xl font-bold mb-8 text-indigo-400">My Profile</h2>
        {profileMessage && (
          <div className="alert alert-success">{profileMessage}</div>
        )}
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleProfileSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleProfileChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                name="email"
                value={profileData.email}
                onChange={handleProfileChange}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="skills">Skills (Comma separated)</label>
            <input
              type="text"
              name="skills"
              value={profileData.skills}
              onChange={handleProfileChange}
              placeholder="e.g., React, JavaScript, CSS"
            />
          </div>
          <div className="form-group">
            <label htmlFor="education">Education (Comma separated)</label>
            <input
              type="text"
              name="education"
              value={profileData.education}
              onChange={handleProfileChange}
              placeholder="e.g., Bachelor's in CS, XYZ University"
            />
          </div>
          <div className="form-group">
            <label htmlFor="workExperience">
              Work Experience (Comma separated)
            </label>
            <input
              type="text"
              name="workExperience"
              value={profileData.workExperience}
              onChange={handleProfileChange}
              placeholder="e.g., Software Engineer at ABC, 2 years"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="password">New Password (Optional)</label>
              <input
                type="password"
                name="password"
                value={profileData.password}
                onChange={handleProfileChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={profileData.confirmPassword}
                onChange={handleProfileChange}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full mt-6">
            Update Profile
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="text-3xl font-bold mb-6 text-white">My Applications</h2>
        {applications.length === 0 ? (
          <p className="text-gray-400 text-lg">
            You haven't applied for any jobs yet. Browse available jobs on the
            home page!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {applications.map((app) => (
              <div
                key={app._id}
                className="bg-gray-900 p-5 rounded-lg shadow-inner border border-gray-700"
              >
                <h3 className="text-xl font-semibold text-indigo-400">
                  {app.job.title} at {app.job.company}
                </h3>
                <p className="text-gray-300 mt-1">
                  Location: {app.job.location}
                </p>
                <p className="text-gray-400 mt-3 text-lg">
                  Status:{" "}
                  <span className="font-bold text-green-400">{app.status}</span>
                </p>
                {app.coverLetter && (
                  <p className="mt-3 text-gray-300">
                    Cover Letter: {app.coverLetter}
                  </p>
                )}
                <p className="text-gray-500 text-xs mt-3">
                  Applied On: {new Date(app.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default JobSeekerDashboard;
