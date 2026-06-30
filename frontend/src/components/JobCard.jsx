import React from "react";
import { Link } from "react-router-dom";

const JobCard = ({ job }) => {
  return (
    <div className="card flex flex-col justify-between h-full hover:border-indigo-500 hover:shadow-xl transition-all duration-300">
      {" "}
      {/* Border hover, softer shadow */}
      <div>
        <h3 className="text-xl font-bold mb-2 text-indigo-400">{job.title}</h3>{" "}
        {/* Slightly smaller title */}
        <p className="text-gray-300 text-sm mb-1">
          <strong className="text-gray-400">Company:</strong> {job.company}
        </p>{" "}
        {/* Smaller text */}
        <p className="text-gray-300 text-sm mb-1">
          <strong className="text-gray-400">Location:</strong> {job.location}
        </p>
        <p className="text-gray-300 text-sm mb-1">
          <strong className="text-gray-400">Job Type:</strong> {job.jobType}
        </p>
        <p className="text-gray-300 text-sm mb-3">
          <strong className="text-gray-400">Experience:</strong>{" "}
          {job.experienceLevel}
        </p>{" "}
        {/* Adjusted margin */}
        {job.salaryRange && (
          <p className="text-gray-300 text-sm mb-3">
            <strong className="text-gray-400">Salary:</strong> {job.salaryRange}
          </p>
        )}
      </div>
      <Link
        to={`/jobs/${job._id}`}
        className="btn-primary w-full text-center mt-auto"
      >
        View Details
      </Link>
    </div>
  );
};

export default JobCard;
