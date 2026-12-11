
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Escape HTML content before inserting user data into an email
const escapeHtml = (value) => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

// Forgot Password
const forgotPassword = async (req, res) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const genericMessage =
      "If your email is registered, you will receive a password reset link.";

    const user = await User.findOne({ email });

    // Do not reveal whether an account exists
    if (!user) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    // Validate email configuration
    const requiredConfig = [
      process.env.SMTP_HOST,
      process.env.SMTP_PORT,
      process.env.SMTP_USER,
      process.env.SMTP_PASS,
      process.env.FRONTEND_URL,
    ];

    if (requiredConfig.some((value) => !value)) {
      console.error("Password reset email configuration is incomplete");

      return res.status(500).json({
        success: false,
        message: "Password reset service is temporarily unavailable",
      });
    }

    let frontendUrl;

    try {
      frontendUrl = new URL(process.env.FRONTEND_URL);

      if (!["http:", "https:"].includes(frontendUrl.protocol)) {
        throw new Error("Invalid frontend URL protocol");
      }
    } catch {
      console.error("Invalid FRONTEND_URL configuration");

      return res.status(500).json({
        success: false,
        message: "Password reset service is temporarily unavailable",
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only SHA-256 hashed token
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires after 15 minutes
    user.resetPasswordExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    frontendUrl.pathname =
      `${frontendUrl.pathname.replace(/\/+$/, "")}/reset-password/${resetToken}`;

    const resetURL = frontendUrl.toString();

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    try {
      await transporter.sendMail({
        from: `"CampusTrack" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: "CampusTrack - Password Reset",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Password Reset Request</h2>

            <p>Hello ${escapeHtml(user.name)},</p>

            <p>
              We received a request to reset your CampusTrack password.
            </p>

            <p>
              Click the button below to create a new password.
            </p>

            <a href="${escapeHtml(resetURL)}"
              style="display:inline-block;padding:12px 20px;
              background:#2563eb;color:white;text-decoration:none;
              border-radius:6px;">
              Reset Password
            </a>

            <p>This link expires in 15 minutes.</p>

            <p>
              If you did not request this, please ignore this email.
            </p>

            <p>Regards,<br/>CampusTrack Team</p>
          </div>
        `,
      });
    } catch (mailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      throw mailError;
    }

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request",
    });
  }
};

// Reset Password
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or expired",
      });
    }

    if (typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide a new password",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password cannot exceed 72 bytes",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or expired",
      });
    }

    user.password = await bcrypt.hash(password, 10);

    // Clear token after successful reset
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
};
