const express = require("express");
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getMyJobs,
} = require("../controllers/jobController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const router = express.Router();

router
  .route("/")
  .get(getJobs) // Publicly accessible to browse jobs
  .post(protect, authorizeRoles("employer"), createJob); // Only employers can create jobs

router.route("/myjobs").get(protect, authorizeRoles("employer"), getMyJobs); // Get jobs posted by the employer

router
  .route("/:id")
  .get(getJobById) // Publicly accessible to view job details
  .put(protect, authorizeRoles("employer"), updateJob) // Only employer who owns the job can update
  .delete(protect, authorizeRoles("employer"), deleteJob); // Only employer who owns the job can delete

module.exports = router;
