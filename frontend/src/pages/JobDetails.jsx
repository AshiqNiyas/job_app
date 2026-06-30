import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useContext(AuthContext);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const [applicationError, setApplicationError] = useState(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/jobs/${id}`);
        setJob(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch job details");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplicationSuccess(false);
    setApplicationError(null);

    if (!user) {
      alert("Please log in to apply for a job.");
      navigate("/auth");
      return;
    }
    if (user.role !== "jobseeker") {
      alert("Only job seekers can apply for jobs.");
      return;
    }

    try {
      await axios.post(
        `${API_URL}/applications/${job._id}`,
        { coverLetter },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setApplicationSuccess(true);
      setCoverLetter("");
    } catch (err) {
      setApplicationError(
        err.response?.data?.message || "Failed to submit application"
      );
    }
  };

  if (loading || authLoading) {
    return (
      <div className="container text-center text-gray-400 text-lg">
        Loading job details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container alert alert-danger text-center">{error}</div>
    );
  }

  if (!job) {
    return (
      <div className="container text-center text-gray-400 text-lg">
        Job not found.
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card max-w-5xl mx-auto">
        <h1 className="text-4xl font-extrabold mb-3 text-indigo-400 leading-tight">
          {job.title}
        </h1>
        <h2 className="text-2xl text-gray-300 mb-6 font-semibold">
          {job.company}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 mb-8 text-gray-300 text-lg">
          <p>
            <strong>Location:</strong> {job.location}
          </p>
          <p>
            <strong>Job Type:</strong> {job.jobType}
          </p>
          <p>
            <strong>Experience Level:</strong> {job.experienceLevel}
          </p>
          {job.salaryRange && (
            <p>
              <strong>Salary Range:</strong> {job.salaryRange}
            </p>
          )}
          {job.applicationDeadline && (
            <p>
              <strong>Application Deadline:</strong>{" "}
              {new Date(job.applicationDeadline).toLocaleDateString()}
            </p>
          )}
          <p>
            <strong>Skills:</strong>{" "}
            {job.skills && job.skills.length > 0
              ? job.skills.join(", ")
              : "N/A"}
          </p>
        </div>

        <hr className="border-gray-700 my-8" />

        <h3 className="text-3xl font-bold mb-4 text-white">Job Description:</h3>
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-lg">
          {job.description}
        </p>

        {user && user.role === "jobseeker" && (
          <div className="mt-10 p-8 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
            <h3 className="text-3xl font-bold mb-6 text-indigo-400">
              Apply for this Job
            </h3>
            {applicationSuccess && (
              <div className="alert alert-success">
                Application submitted successfully!
              </div>
            )}
            {applicationError && (
              <div className="alert alert-danger">{applicationError}</div>
            )}
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label htmlFor="coverLetter">Cover Letter (Optional)</label>
                <textarea
                  id="coverLetter"
                  rows="6"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Tell us why you're a great fit for this role, highlight relevant experience and skills..."
                ></textarea>
              </div>
              <button type="submit" className="btn-primary w-full mt-4">
                Submit Application
              </button>
            </form>
          </div>
        )}

        {!user && (
          <p className="mt-10 text-center text-gray-400 text-lg">
            <Link
              to="/auth"
              className="font-semibold text-indigo-400 hover:text-indigo-300 mr-1"
            >
              Log in
            </Link>{" "}
            or{" "}
            <Link
              to="/auth"
              className="font-semibold text-indigo-400 hover:text-indigo-300 ml-1"
            >
              Register
            </Link>{" "}
            as a job seeker to apply for this job.
          </p>
        )}
      </div>
    </div>
  );
};

export default JobDetails;
