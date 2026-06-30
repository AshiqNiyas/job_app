import React, { useState, useEffect } from "react";
import axios from "axios";
import JobCard from "../components/JobCard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/jobs`, {
        params: {
          keyword: searchKeyword,
          location: searchLocation,
          type: jobType,
          experience: experienceLevel,
        },
      });
      setJobs(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []); // Initial fetch

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  return (
    <div className="container">
      <h1 className="text-5xl font-extrabold text-center mb-10 text-white leading-tight">
        Find Your <span className="text-indigo-500">Dream Job</span> Today
      </h1>

      <form
        onSubmit={handleSearch}
        className="bg-gray-800 p-8 rounded-xl shadow-2xl mb-12 flex flex-col md:flex-row md:items-end gap-6 border border-gray-700"
      >
        <div className="form-group flex-1">
          <label htmlFor="keyword">Keyword</label>
          <input
            type="text"
            id="keyword"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="e.g., React Developer, Google"
          />
        </div>
        <div className="form-group flex-1">
          <label htmlFor="location">Location</label>
          <input
            type="text"
            id="location"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            placeholder="e.g., New York, Remote"
          />
        </div>
        <div className="form-group w-full md:w-1/4">
          <label htmlFor="jobType">Job Type</label>
          <select
            id="jobType"
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
          >
            <option value="">All</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
            <option value="Temporary">Temporary</option>
          </select>
        </div>
        <div className="form-group w-full md:w-1/4">
          <label htmlFor="experience">Experience Level</label>
          <select
            id="experience"
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
          >
            <option value="">All</option>
            <option value="Entry-level">Entry-level</option>
            <option value="Mid-level">Mid-level</option>
            <option value="Senior-level">Senior-level</option>
          </select>
        </div>
        <button type="submit" className="btn-primary w-full md:w-auto mt-auto">
          Search Jobs
        </button>
      </form>

      {loading ? (
        <p className="text-center text-gray-400 text-lg">Loading jobs...</p>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : jobs.length === 0 ? (
        <p className="text-center text-gray-400 text-lg">
          No jobs found matching your criteria. Try a different search!
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
