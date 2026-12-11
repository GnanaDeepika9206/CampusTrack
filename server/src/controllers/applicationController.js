
const mongoose = require("mongoose");
const Application = require("../models/Application");

// Validate MongoDB ObjectId
const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Handle Mongoose validation errors
const getValidationMessage = (error) => {
  if (error.name === "ValidationError") {
    return Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  if (error.name === "CastError") {
    return `Invalid value for ${error.path}`;
  }

  return "Invalid application data";
};

// Create Application
const createApplication = async (req, res) => {
  try {
    const {
      companyName,
      jobRole,
      jobDescription,
      package: salaryPackage,
      location,
      applicationDate,
      notes,
    } = req.body;

    if (
      typeof companyName !== "string" ||
      !companyName.trim() ||
      typeof jobRole !== "string" ||
      !jobRole.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name and job role are required",
      });
    }

    const application = await Application.create({
      student: req.user._id,
      companyName,
      jobRole,
      jobDescription,
      package: salaryPackage,
      location,
      applicationDate,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Application created successfully",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error);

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
      message: "Failed to create application",
    });
  }
};

// Get All Applications
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      student: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
    });
  }
};

// Get Single Application
const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOne({
      _id: id,
      student: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("Get application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch application",
    });
  }
};

// Update Application
const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const allowedFields = [
      "companyName",
      "jobRole",
      "jobDescription",
      "package",
      "location",
      "applicationDate",
      "status",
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
      updates.companyName !== undefined &&
      (typeof updates.companyName !== "string" ||
        !updates.companyName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot be empty",
      });
    }

    if (
      updates.jobRole !== undefined &&
      (typeof updates.jobRole !== "string" ||
        !updates.jobRole.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Job role cannot be empty",
      });
    }

    const application = await Application.findOneAndUpdate(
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

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error);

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
      message: "Failed to update application",
    });
  }
};

// Delete Application
const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      student: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete application",
    });
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
