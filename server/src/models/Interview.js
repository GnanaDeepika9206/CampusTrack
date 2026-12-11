
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student reference is required"],
    },

    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: [true, "Application reference is required"],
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

    round: {
      type: String,
      required: [true, "Interview round is required"],
      trim: true,
      minlength: [2, "Interview round must contain at least 2 characters"],
      maxlength: [100, "Interview round cannot exceed 100 characters"],
    },

    interviewDate: {
      type: Date,
      required: [true, "Interview date is required"],
      validate: {
        validator: function (value) {
          return value instanceof Date && !isNaN(value.getTime());
        },
        message: "Please provide a valid interview date",
      },
    },

    mode: {
      type: String,
      enum: {
        values: ["Online", "Offline"],
        message: "Interview mode must be Online or Offline",
      },
      required: [true, "Interview mode is required"],
    },

    status: {
      type: String,
      enum: {
        values: ["Scheduled", "Completed", "Passed", "Failed"],
        message: "Invalid interview status",
      },
      default: "Scheduled",
    },

    meetingLink: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Meeting link cannot exceed 500 characters"],
      validate: {
        validator: function (value) {
          if (!value) return true;

          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "Please provide a valid meeting URL",
      },
    },

    feedback: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2000, "Feedback cannot exceed 2000 characters"],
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

module.exports = mongoose.model("Interview", interviewSchema);
