
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student reference is required"],
    },

    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      minlength: [2, "Company name must contain at least 2 characters"],
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },

    jobRole: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      minlength: [2, "Job role must contain at least 2 characters"],
      maxlength: [100, "Job role cannot exceed 100 characters"],
    },

    jobDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: [3000, "Job description cannot exceed 3000 characters"],
    },

    package: {
      type: Number,
      min: [0, "Package cannot be negative"],
      default: null,
    },

    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: [100, "Location cannot exceed 100 characters"],
    },

    applicationDate: {
      type: Date,
      default: Date.now,
      validate: {
        validator: function (value) {
          return value <= new Date();
        },
        message: "Application date cannot be in the future",
      },
    },

    status: {
      type: String,
      enum: {
        values: [
          "Applied",
          "Under Review",
          "Shortlisted",
          "Interview",
          "Selected",
          "Rejected",
        ],
        message: "Invalid application status",
      },
      default: "Applied",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2000, "Notes cannot exceed 2000 characters"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Application", applicationSchema);
