
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must contain at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email cannot exceed 254 characters"],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must contain at least 8 characters"],
    },

    role: {
      type: String,
      enum: {
        values: ["student", "placement_officer", "admin"],
        message: "Invalid user role",
      },
      default: "student",
    },

    collegeName: {
      type: String,
      trim: true,
      default: "",
      maxlength: [150, "College name cannot exceed 150 characters"],
    },

    course: {
      type: String,
      trim: true,
      default: "",
      maxlength: [100, "Course cannot exceed 100 characters"],
    },

    graduationYear: {
      type: Number,
      default: null,
      min: [2020, "Invalid graduation year"],
      max: [2100, "Invalid graduation year"],
      validate: {
        validator: (value) =>
          value === null || Number.isInteger(value),
        message: "Graduation year must be a whole number",
      },
    },

    profilePicture: {
      type: String,
      default: "",
    },

    // Password Reset Fields
    resetPasswordToken: {
      type: String,
      default: undefined,
    },

    resetPasswordExpires: {
      type: Date,
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
