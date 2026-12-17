const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill in all required fields." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }

    // Hash password using bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userRole = role === "admin" ? "admin" : "user";

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: userRole,
    });

    res.status(201).json({
      message: "Registration successful! Please login.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Server error during registration." });
  }
};

// POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || "1h";
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn }
    );

    const decoded = jwt.decode(token);

    res.status(200).json({
      message: "Login successful!",
      token,
      expiresAt: decoded?.exp ? decoded.exp * 1000 : null,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error during login." });
  }
};

// GET /api/auth/me (Protected Dashboard Route)
const getDashboard = async (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
    tokenExpiresAt: req.tokenExp ? req.tokenExp * 1000 : null,
  });
};

// GET /api/auth/admin (Protected + Admin Role Authorization Route)
const getAdminInfo = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    res.status(200).json({
      message: "Admin access granted.",
      totalUsers,
      checkedBy: req.user.email,
    });
  } catch (error) {
    console.error("Admin route error:", error.message);
    res.status(500).json({ message: "Server error while checking admin access." });
  }
};

// POST /api/auth/logout
const logoutUser = (req, res) => {
  res.status(200).json({ message: "Logged out successfully." });
};

module.exports = {
  registerUser,
  loginUser,
  getDashboard,
  getAdminInfo,
  logoutUser,
};
