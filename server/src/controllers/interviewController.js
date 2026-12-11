
const mongoose = require("mongoose");
const Interview = require("../models/Interview");
const Application = require("../models/Application");

// Validate MongoDB ObjectId
const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Get meaningful validation error messages
const getValidationMessage = (error) => {
  if (error.name === "ValidationError") {
    return Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  if (error.name === "CastError") {
    return `Invalid value for ${error.path}`;
  }

  return "Invalid interview data";
};

// Create Interview
const createInterview = async (req, res) => {
  try {
    const {
      application,
      round,
      interviewDate,
      mode,
      meetingLink,
      notes,
    } = req.body;

    if (
      !application ||
      typeof round !== "string" ||
      !round.trim() ||
      !interviewDate ||
      !mode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    if (!isValidId(application)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    if (isNaN(new Date(interviewDate).getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid interview date",
      });
    }

    if (!["Online", "Offline"].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: "Interview mode must be Online or Offline",
      });
    }

    // Verify application belongs to logged-in student
    const jobApplication = await Application.findOne({
      _id: application,
      student: req.user._id,
    });

    if (!jobApplication) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const interview = await Interview.create({
      student: req.user._id,
      application: jobApplication._id,
      companyName: jobApplication.companyName,
      jobRole: jobApplication.jobRole,
      round,
      interviewDate,
      mode,
      meetingLink,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Interview scheduled successfully",
      interview,
    });
  } catch (error) {
    console.error("Create interview error:", error);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: getValidationMessage(error),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to schedule interview",
    });
  }
};

// Get All Interviews
const getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({
      student: req.user._id,
    })
      .populate("application", "companyName jobRole status")
      .sort({ interviewDate: 1 });

    return res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error("Get interviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interviews",
    });
  }
};

// Get Single Interview
const getInterviewById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      student: req.user._id,
    }).populate("application", "companyName jobRole status");

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    return res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("Get interview error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview",
    });
  }
};

// Update Interview
const updateInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
    }

    const allowedFields = [
      "round",
      "interviewDate",
      "mode",
      "status",
      "meetingLink",
      "feedback",
      "notes",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      updates.round !== undefined &&
      (typeof updates.round !== "string" ||
        !updates.round.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Interview round cannot be empty",
      });
    }

    if (
      updates.interviewDate !== undefined &&
      isNaN(new Date(updates.interviewDate).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid interview date",
      });
    }

    if (
      updates.mode !== undefined &&
      !["Online", "Offline"].includes(updates.mode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Interview mode must be Online or Offline",
      });
    }

    const interview = await Interview.findOneAndUpdate(
      {
        _id: id,
        student: req.user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview updated successfully",
      interview,
    });
  } catch (error) {
    console.error("Update interview error:", error);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: getValidationMessage(error),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update interview",
    });
  }
};

// Delete Interview
const deleteInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
    }

    const interview = await Interview.findOneAndDelete({
      _id: id,
      student: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview deleted successfully",
    });
  } catch (error) {
    console.error("Delete interview error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete interview",
    });
  }
};

module.exports = {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
};
