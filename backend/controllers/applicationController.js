const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private/JobSeeker
const applyForJob = async (req, res) => {
  const { jobId } = req.params;
  const { coverLetter } = req.body;

  const job = await Job.findById(jobId);
  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  if (req.user.role !== "jobseeker") {
    return res
      .status(403)
      .json({ message: "Only job seekers can apply for jobs" });
  }

  const existingApplication = await Application.findOne({
    job: jobId,
    jobSeeker: req.user._id,
  });
  if (existingApplication) {
    return res
      .status(400)
      .json({ message: "You have already applied for this job" });
  }

  const application = new Application({
    job: jobId,
    jobSeeker: req.user._id,
    coverLetter,
  });

  const createdApplication = await application.save();
  res.status(201).json(createdApplication);
};

// @desc    Get applications for a specific job (for employer)
// @route   GET /api/applications/job/:jobId
// @access  Private/Employer
const getApplicationsForJob = async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findById(jobId);
  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  if (job.employer.toString() !== req.user._id.toString()) {
    return res
      .status(403)
      .json({ message: "Not authorized to view applications for this job" });
  }

  const applications = await Application.find({ job: jobId }).populate(
    "jobSeeker",
    "name email skills education workExperience"
  );
  res.json(applications);
};

// @desc    Get applications by the logged-in job seeker
// @route   GET /api/applications/myapplications
// @access  Private/JobSeeker
const getMyApplications = async (req, res) => {
  const applications = await Application.find({
    jobSeeker: req.user._id,
  }).populate("job", "title company location jobType");
  res.json(applications);
};

// @desc    Update application status (for employer)
// @route   PUT /api/applications/:id/status
// @access  Private/Employer
const updateApplicationStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const application = await Application.findById(id).populate("job");

  if (!application) {
    return res.status(404).json({ message: "Application not found" });
  }

  if (application.job.employer.toString() !== req.user._id.toString()) {
    return res
      .status(403)
      .json({ message: "Not authorized to update this application" });
  }

  application.status = status || application.status;
  const updatedApplication = await application.save();
  res.json(updatedApplication);
};

module.exports = {
  applyForJob,
  getApplicationsForJob,
  getMyApplications,
  updateApplicationStatus,
};
