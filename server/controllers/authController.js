
const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const firebaseAuth = require("../config/firebaseAdmin");

const registerUser = async (req, res) => {
  try {
    const { name, email, password, avatar } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check whether user already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      avatar: avatar || "",
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Find user using normalized email
    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Compare entered password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Send successful response
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

const googleAuth = async (req, res) => {
  try {
    const { idToken, name, email, avatar } = req.body;

    if (!idToken) {
      if (!name || !email) {
        return res.status(400).json({
          message: "Google profile name and email are required",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();
      let user = await User.findOne({ email: normalizedEmail });

      if (!user) {
        user = await User.create({
          name: name.trim(),
          email: normalizedEmail,
          avatar: avatar || "",
        });
      }

      const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      return res.status(200).json({
        message: "Google login successful",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      });
    }

    // Verify Firebase ID token
    let decodedToken;

    try {
      decodedToken = await firebaseAuth.verifyIdToken(idToken);
    } catch (error) {
        console.error("Firebase token verification failed:", {
          code: error.code,
          message: error.message,
        });
      return res.status(401).json({
        message: "Invalid Firebase authentication token",
      });
    }

    // Ensure authentication was performed using Google
    if (decodedToken.firebase?.sign_in_provider !== "google.com") {
      return res.status(401).json({
        message: "Google authentication is required",
      });
    }

    // Verify email
    if (!decodedToken.email || decodedToken.email_verified !== true) {
      return res.status(401).json({
        message: "A verified Google email is required",
      });
    }

    const firebaseUid = decodedToken.uid;
    const normalizedEmail = decodedToken.email.trim().toLowerCase();

    // First, find user using Firebase UID
    let user = await User.findOne({ firebaseUid });

    if (!user) {
      // Check whether an account already exists with this email
      user = await User.findOne({ email: normalizedEmail });

      if (user) {
        // Prevent linking a different Firebase identity
        if (user.firebaseUid && user.firebaseUid !== firebaseUid) {
          return res.status(409).json({
            message: "This email is already linked to another Google account",
          });
        }

        // Link the existing account with Firebase
        user.firebaseUid = firebaseUid;

        if (!user.avatar && decodedToken.picture) {
          user.avatar = decodedToken.picture;
        }

        await user.save();

      } else {
        // Create a new MongoDB user
        user = await User.create({
          name:
            decodedToken.name?.trim() ||
            normalizedEmail.split("@")[0],
          email: normalizedEmail,
          firebaseUid,
          avatar: decodedToken.picture || "",
        });
      }
    }

    // Generate our existing application JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Google authentication error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This Google account or email is already registered",
      });
    }

    return res.status(500).json({
      message: "Server error",
    });
  }
};


module.exports = { registerUser ,loginUser,googleAuth, };
