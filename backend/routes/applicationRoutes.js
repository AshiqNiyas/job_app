const express = require("express");
const {
  applyForJob,
  getApplicationsForJob,
  getMyApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/:jobId", protect, authorizeRoles("jobseeker"), applyForJob); // Job seekers apply

router.get(
  "/myapplications",
  protect,
  authorizeRoles("jobseeker"),
  getMyApplications
); // Job seekers view their applications

router.get(
  "/job/:jobId",
  protect,
  authorizeRoles("employer"),
  getApplicationsForJob
); // Employers view applications for their specific jobs

router.put(
  "/:id/status",
  protect,
  authorizeRoles("employer"),
  updateApplicationStatus
); // Employers update application status

module.exports = router;
