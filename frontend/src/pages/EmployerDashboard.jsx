import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EmployerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applicationError, setApplicationError] = useState(null);

  // Form states for adding/editing jobs
  const [jobFormData, setJobFormData] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    jobType: "Full-time",
    experienceLevel: "Entry-level",
    salaryRange: "",
    applicationDeadline: "",
    skills: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editJobId, setEditJobId] = useState(null);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const fetchMyJobs = async () => {
    if (!user || user.role !== "employer") return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/jobs/myjobs`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setJobs(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch your jobs");
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicationsForJob = async (jobId) => {
    setApplications([]); // Clear previous applications
    setSelectedJobId(jobId); // Set the selected job immediately
    if (!user || user.role !== "employer" || !jobId) return;
    setLoading(true);
    setApplicationError(null);
    try {
      const { data } = await axios.get(`${API_URL}/applications/job/${jobId}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setApplications(data);
    } catch (err) {
      setApplicationError(
        err.response?.data?.message ||
          "Failed to fetch applications for this job"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, [user]);

  const handleFormChange = (e) => {
    setJobFormData({ ...jobFormData, [e.target.name]: e.target.value });
  };

  const handleSkillsChange = (e) => {
    setJobFormData({ ...jobFormData, skills: e.target.value });
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const skillsArray = jobFormData.skills
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
    const dataToSend = { ...jobFormData, skills: skillsArray };

    try {
      if (isEditing) {
        await axios.put(`${API_URL}/jobs/${editJobId}`, dataToSend, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setFormSuccess("Job updated successfully!");
      } else {
        await axios.post(`${API_URL}/jobs`, dataToSend, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setFormSuccess("Job posted successfully!");
      }
      setJobFormData({
        // Reset form
        title: "",
        company: "",
        location: "",
        description: "",
        jobType: "Full-time",
        experienceLevel: "Entry-level",
        salaryRange: "",
        applicationDeadline: "",
        skills: "",
      });
      setIsEditing(false);
      setEditJobId(null);
      fetchMyJobs(); // Refresh job list
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save job");
    }
  };

  const handleEditClick = (job) => {
    setJobFormData({
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      jobType: job.jobType,
      experienceLevel: job.experienceLevel,
      salaryRange: job.salaryRange || "",
      applicationDeadline: job.applicationDeadline
        ? new Date(job.applicationDeadline).toISOString().split("T")[0]
        : "", // Format for date input
      skills: job.skills.join(", ") || "",
    });
    setIsEditing(true);
    setEditJobId(job._id);
    setFormSuccess(null);
    setFormError(null);
  };

  const handleDeleteJob = async (jobId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this job and all its applications?"
      )
    ) {
      try {
        await axios.delete(`${API_URL}/jobs/${jobId}`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setFormSuccess("Job deleted successfully!");
        fetchMyJobs(); // Refresh job list
        if (selectedJobId === jobId) {
          setSelectedJobId(null); // Deselect if currently viewing its applications
          setApplications([]);
        }
      } catch (err) {
        setFormError(err.response?.data?.message || "Failed to delete job");
      }
    }
  };

  const handleApplicationStatusChange = async (applicationId, newStatus) => {
    try {
      await axios.put(
        `${API_URL}/applications/${applicationId}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId ? { ...app, status: newStatus } : app
        )
      );
      setFormSuccess("Application status updated!");
    } catch (err) {
      setApplicationError(
        err.response?.data?.message || "Failed to update application status"
      );
    }
  };

  if (loading && !error && !applicationError) {
    return (
      <div className="container text-center text-gray-400 text-lg">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="text-4xl font-extrabold text-center mb-10 text-white">
        Employer Dashboard
      </h1>

      <div className="card mb-12">
        <h2 className="text-3xl font-bold mb-8 text-indigo-400">
          {isEditing ? "Edit Job" : "Post a New Job"}
        </h2>
        {formError && <div className="alert alert-danger">{formError}</div>}
        {formSuccess && (
          <div className="alert alert-success">{formSuccess}</div>
        )}
        <form onSubmit={handleJobSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="title">Job Title</label>
              <input
                type="text"
                name="title"
                value={jobFormData.title}
                onChange={handleFormChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="company">Company Name</label>
              <input
                type="text"
                name="company"
                value={jobFormData.company}
                onChange={handleFormChange}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              name="location"
              value={jobFormData.location}
              onChange={handleFormChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Job Description</label>
            <textarea
              name="description"
              value={jobFormData.description}
              onChange={handleFormChange}
              rows="7"
              required
            ></textarea>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="jobType">Job Type</label>
              <select
                name="jobType"
                value={jobFormData.jobType}
                onChange={handleFormChange}
                required
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Temporary">Temporary</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="experienceLevel">Experience Level</label>
              <select
                name="experienceLevel"
                value={jobFormData.experienceLevel}
                onChange={handleFormChange}
                required
              >
                <option value="Entry-level">Entry-level</option>
                <option value="Mid-level">Mid-level</option>
                <option value="Senior-level">Senior-level</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="salaryRange">Salary Range (Optional)</label>
              <input
                type="text"
                name="salaryRange"
                value={jobFormData.salaryRange}
                onChange={handleFormChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="applicationDeadline">
                Application Deadline (Optional)
              </label>
              <input
                type="date"
                name="applicationDeadline"
                value={jobFormData.applicationDeadline}
                onChange={handleFormChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="skills">Required Skills (Comma separated)</label>
            <input
              type="text"
              name="skills"
              value={jobFormData.skills}
              onChange={handleSkillsChange}
              placeholder="e.g., React, Node.js, MongoDB"
            />
          </div>
          <div className="flex justify-end space-x-4 mt-8">
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setEditJobId(null);
                  setJobFormData({
                    title: "",
                    company: "",
                    location: "",
                    description: "",
                    jobType: "Full-time",
                    experienceLevel: "Entry-level",
                    salaryRange: "",
                    applicationDeadline: "",
                    skills: "",
                  });
                  setFormError(null);
                  setFormSuccess(null);
                }}
                className="btn-secondary-outline"
              >
                Cancel Edit
              </button>
            )}
            <button type="submit" className="btn-primary">
              {isEditing ? "Update Job" : "Post Job"}
            </button>
          </div>
        </form>
      </div>

      <div className="card mb-12">
        <h2 className="text-3xl font-bold mb-6 text-white">My Posted Jobs</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        {jobs.length === 0 ? (
          <p className="text-gray-400 text-lg">
            You haven't posted any jobs yet. Use the form above to get started!
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="bg-gray-900 p-5 rounded-lg shadow-inner flex flex-col md:flex-row justify-between items-start md:items-center border border-gray-700"
              >
                <div>
                  <h3 className="text-xl font-semibold text-indigo-400">
                    {job.title}
                  </h3>
                  <p className="text-gray-300 text-sm mt-1">
                    {job.company} - {job.location} ({job.jobType})
                  </p>
                  <p className="text-gray-400 text-xs mt-2">
                    Status:{" "}
                    <span
                      className={`font-bold text-sm ${
                        job.status === "Open"
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {job.status}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mt-4 md:mt-0">
                  <button
                    onClick={() => fetchApplicationsForJob(job._id)}
                    className="btn-secondary-outline text-sm py-2"
                  >
                    View Applications
                  </button>
                  <button
                    onClick={() => handleEditClick(job)}
                    className="btn-primary text-sm py-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteJob(job._id)}
                    className="btn-danger text-sm py-2"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedJobId && (
        <div className="card">
          <h2 className="text-3xl font-bold mb-6 text-white">
            Applications for "
            <span className="text-indigo-400">
              {jobs.find((j) => j._id === selectedJobId)?.title}
            </span>
            "
          </h2>
          {applicationError && (
            <div className="alert alert-danger">{applicationError}</div>
          )}
          {applications.length === 0 && !loading && !applicationError ? (
            <p className="text-gray-400 text-lg">
              No applications for this job yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {applications.map((app) => (
                <div
                  key={app._id}
                  className="bg-gray-900 p-5 rounded-lg shadow-inner border border-gray-700"
                >
                  <h3 className="text-xl font-semibold text-indigo-400">
                    Applicant: {app.jobSeeker.name}
                  </h3>
                  <p className="text-gray-300 mt-1">
                    Email: {app.jobSeeker.email}
                  </p>
                  <p className="text-gray-400 mt-3 text-lg">
                    Status:{" "}
                    <span className="font-bold text-green-400">
                      {app.status}
                    </span>
                  </p>
                  {app.coverLetter && (
                    <p className="mt-3 text-gray-300">
                      <strong>Cover Letter:</strong>{" "}
                      <span className="italic">{app.coverLetter}</span>
                    </p>
                  )}

                  <div className="mt-5 border-t border-gray-700 pt-4">
                    <h4 className="text-xl font-semibold text-white mb-3">
                      Applicant's Profile:
                    </h4>
                    <p className="text-gray-300 text-sm">
                      Skills: {app.jobSeeker.skills?.join(", ") || "N/A"}
                    </p>
                    <p className="text-gray-300 text-sm">
                      Education: {app.jobSeeker.education?.join(", ") || "N/A"}
                    </p>
                    <p className="text-gray-300 text-sm">
                      Work Experience:{" "}
                      {app.jobSeeker.workExperience?.join(", ") || "N/A"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-5">
                    <button
                      onClick={() =>
                        handleApplicationStatusChange(app._id, "Reviewed")
                      }
                      className="btn-primary text-sm py-2"
                    >
                      Reviewed
                    </button>
                    <button
                      onClick={() =>
                        handleApplicationStatusChange(
                          app._id,
                          "Interview Scheduled"
                        )
                      }
                      className="btn-success text-sm py-2"
                    >
                      Interview
                    </button>
                    <button
                      onClick={() =>
                        handleApplicationStatusChange(app._id, "Accepted")
                      }
                      className="btn-success text-sm py-2"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() =>
                        handleApplicationStatusChange(app._id, "Rejected")
                      }
                      className="btn-danger text-sm py-2"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;
