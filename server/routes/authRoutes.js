const express = require("express");
const {
  registerUser,
  loginUser,
  getDashboard,
  getAdminInfo,
  logoutUser,
} = require("../controllers/authController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/me", protect, getDashboard);
router.get("/admin", protect, authorize("admin"), getAdminInfo);

module.exports = router;
