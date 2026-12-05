const express = require("express");
const rateLimit = require("express-rate-limit");

const router = express.Router();

// Importing the auth controllers
const {
  login,
  signup,
  sendForgotPasswordOtp,
  verifyForgotPasswordOtp,
  changePasswordWithOtp,
} = require("../controllers/Auth");

const sendOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.FORGOT_PASSWORD_RATE_LIMIT_MAX, 10) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many OTP requests from this IP. Please try again after 15 minutes.",
  },
});

const verifyOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.VERIFY_OTP_RATE_LIMIT_MAX, 10) || 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many OTP verification attempts from this IP. Please try again after 15 minutes.",
  },
});

const changePasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RESET_PASSWORD_RATE_LIMIT_MAX, 10) || 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many password change attempts from this IP. Please try again after 15 minutes.",
  },
});

router.post("/login", login);
router.post("/signup", signup);
router.post("/forgot-password/send-otp", sendOtpLimiter, sendForgotPasswordOtp);
router.post("/forgot-password/verify-otp", verifyOtpLimiter, verifyForgotPasswordOtp);
router.post("/forgot-password/reset", changePasswordLimiter, changePasswordWithOtp);

module.exports = router;
