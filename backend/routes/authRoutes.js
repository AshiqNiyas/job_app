const express = require("express");
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateJobSeekerProfile,
} = require("../controllers/authController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);
router.put(
  "/profile",
  protect,
  authorizeRoles("jobseeker"),
  updateJobSeekerProfile
); // Job seeker profile update

module.exports = router;
