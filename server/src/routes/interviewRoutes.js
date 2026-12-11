
const express = require("express");
const router = express.Router();

const {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} = require("../controllers/interviewController");

const { protect } = require("../middleware/authMiddleware");

// Create interview
router.post("/", protect, createInterview);

// Get all interviews
router.get("/", protect, getInterviews);

// Get single interview
router.get("/:id", protect, getInterviewById);

// Update interview
router.put("/:id", protect, updateInterview);

// Delete interview
router.delete("/:id", protect, deleteInterview);

module.exports = router;
