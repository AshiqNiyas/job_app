const Job = require("../models/Job");
const Application = require("../models/Application");

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  const { keyword, location, type, experience } = req.query;
  let query = {};

  if (keyword) {
    query.$or = [
      { title: { $regex: keyword, $options: "i" } },
      { company: { $regex: keyword, $options: "i" } },
      { description: { $regex: keyword, $options: "i" } },
      { skills: { $in: [new RegExp(keyword, "i")] } },
    ];
  }
  if (location) {
    query.location = { $regex: location, $options: "i" };
  }
  if (type) {
    query.jobType = type;
  }
  if (experience) {
    query.experienceLevel = experience;
  }

  const jobs = await Job.find(query).populate("employer", "name email");
  res.json(jobs);
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  const job = await Job.findById(req.params.id).populate(
    "employer",
    "name email"
  );
  if (job) {
    res.json(job);
  } else {
    res.status(404).json({ message: "Job not found" });
  }
};

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private/Employer
const createJob = async (req, res) => {
  const {
    title,
    company,
    location,
    description,
    jobType,
    experienceLevel,
    salaryRange,
    applicationDeadline,
    skills,
  } = req.body;

  if (
    !title ||
    !company ||
    !location ||
    !description ||
    !jobType ||
    !experienceLevel
  ) {
    return res.status(400).json({ message: "Please fill all required fields" });
  }

  const job = new Job({
    employer: req.user._id,
    title,
    company,
    location,
    description,
    jobType,
    experienceLevel,
    salaryRange,
    applicationDeadline,
    skills,
  });

  const createdJob = await job.save();
  res.status(201).json(createdJob);
};

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private/Employer
const updateJob = async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (job) {
    if (job.employer.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this job" });
    }

    job.title = req.body.title || job.title;
    job.company = req.body.company || job.company;
    job.location = req.body.location || job.location;
    job.description = req.body.description || job.description;
    job.jobType = req.body.jobType || job.jobType;
    job.experienceLevel = req.body.experienceLevel || job.experienceLevel;
    job.salaryRange = req.body.salaryRange || job.salaryRange;
    job.applicationDeadline =
      req.body.applicationDeadline || job.applicationDeadline;
    job.skills = req.body.skills || job.skills;
    job.status = req.body.status || job.status;

    const updatedJob = await job.save();
    res.json(updatedJob);
  } else {
    res.status(404).json({ message: "Job not found" });
  }
};

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private/Employer
const deleteJob = async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (job) {
    if (job.employer.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this job" });
    }
    await Job.deleteOne({ _id: job._id }); // Use deleteOne on the model
    await Application.deleteMany({ job: job._id }); // Delete associated applications
    res.json({ message: "Job and associated applications removed" });
  } else {
    res.status(404).json({ message: "Job not found" });
  }
};

// @desc    Get jobs posted by the logged-in employer
// @route   GET /api/jobs/myjobs
// @access  Private/Employer
const getMyJobs = async (req, res) => {
  const jobs = await Job.find({ employer: req.user._id });
  res.json(jobs);
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getMyJobs,
};
