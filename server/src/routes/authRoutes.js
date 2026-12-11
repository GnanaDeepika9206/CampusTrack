
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  updateProfile,
  uploadProfilePicture,
  changePassword,
} = require("../controllers/authController");

const {
  forgotPassword,
  resetPassword,
} = require("../controllers/passwordResetController");

const {
  googleLogin,
} = require("../controllers/googleAuthController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Google Login
router.post("/google", googleLogin);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password/:token", resetPassword);

// Get Profile
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "User profile fetched successfully",
    user: req.user,
  });
});

// Update Profile
router.put("/me", protect, updateProfile);

// Change Password
router.put("/change-password", protect, changePassword);

// Upload Profile Picture
router.post(
  "/profile-picture",
  protect,
  upload.single("profilePicture"),
  uploadProfilePicture
);

module.exports = router;
