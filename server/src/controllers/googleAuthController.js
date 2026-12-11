
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const client = new OAuth2Client();

const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (
      typeof credential !== "string" ||
      !credential.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
    }

    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const jwtSecret = process.env.JWT_SECRET;

    if (!googleClientId || !jwtSecret) {
      console.error("Google authentication configuration is missing");

      return res.status(500).json({
        success: false,
        message: "Authentication service is temporarily unavailable",
      });
    }

    // Verify Google ID token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      !payload.email_verified
    ) {
      return res.status(401).json({
        success: false,
        message: "Please use a valid, verified Google account",
      });
    }

    const email = payload.email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(401).json({
        success: false,
        message: "Invalid Google email address",
      });
    }

    let user = await User.findOne({ email });

    if (!user) {
      try {
        user = await User.create({
          name:
            typeof payload.name === "string" && payload.name.trim()
              ? payload.name.trim().slice(0, 100)
              : "CampusTrack User",
          email,
          password: crypto.randomBytes(32).toString("hex"),
          role: "student",
        });
      } catch (error) {
        // Handle simultaneous Google registrations for the same email
        if (error.code === 11000) {
          user = await User.findOne({ email });
        } else {
          throw error;
        }
      }
    }

    if (!user) {
      return res.status(500).json({
        success: false,
        message: "Unable to create or retrieve user account",
      });
    }

    // Generate CampusTrack JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      jwtSecret,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Google login error:", error.message);

    // Invalid Google tokens
    if (
      error.name === "OAuthError" ||
      error.message?.toLowerCase().includes("token")
    ) {
      return res.status(401).json({
        success: false,
        message: "Google authentication failed",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during Google login",
    });
  }
};

module.exports = { googleLogin };
