const crypto = require("crypto");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const {
  sendRegistrationConfirmationEmail,
  sendPasswordOtpEmail,
  sendPasswordChangedConfirmationEmail,
} = require("../utils/sendEmail");

const hashSecret = (value) =>
  crypto.createHash("sha256").update(String(value)).digest("hex");

const safeHashEqual = (hashA, hashB) => {
  if (!hashA || !hashB || hashA.length !== hashB.length) return false;
  return crypto.timingSafeEqual(Buffer.from(hashA, "hex"), Buffer.from(hashB, "hex"));
};

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const findUserByEmailInsensitive = async (email) => {
  const normalized = email.trim().toLowerCase();
  return User.findOne({
    email: { $regex: new RegExp(`^${escapeRegExp(normalized)}$`, "i") },
  });
};

exports.signup = async (req, res) => {
  try {
    // Extracting data from req body (ignoring any role sent from client)
    const { username, email, password, confirmPassword } = req.body || {};

    const trimmedUsername = typeof username === "string" ? username.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const passwordStr = typeof password === "string" ? password : "";
    const confirmPasswordStr = typeof confirmPassword === "string" ? confirmPassword : "";

    const errors = {};

    // Full Name: Required, minimum 3 characters
    if (!trimmedUsername) {
      errors.username = "Full name is required.";
    } else if (trimmedUsername.length < 3) {
      errors.username = "Full name must be at least 3 characters long.";
    }

    // Email: Required and valid format
    if (!normalizedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    // Password: Required, minimum 8 characters
    if (!passwordStr) {
      errors.password = "Password is required.";
    } else if (passwordStr.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    }

    // Confirm Password: Required and must match password
    if (!confirmPasswordStr) {
      errors.confirmPassword = "Confirm password is required.";
    } else if (passwordStr !== confirmPasswordStr) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(errors).length > 0) {
      const firstMessage = Object.values(errors)[0];
      return res.status(400).json({
        success: false,
        message: firstMessage,
        errors,
      });
    }

    // Check whether email is already registered (case-insensitive)
    const checkUser = await findUserByEmailInsensitive(normalizedEmail);
    if (checkUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address is already registered.",
        errors: {
          email: "This email address is already registered.",
        },
      });
    }

    // Hashing password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10;
    const hashedPassword = await bcrypt.hash(passwordStr, saltRounds);

    // SECURITY: Normal public signup MUST always create role = "Borrower"
    // Never trust role passed in request body
    const userEntry = await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role: "Borrower",
    });

    const userObj = userEntry.toObject();
    delete userObj.password;

    // Send confirmation email ONLY after user account creation succeeds
    let emailSent = false;
    let emailError = null;
    try {
      await sendRegistrationConfirmationEmail({
        username: userEntry.username,
        email: userEntry.email,
      });
      emailSent = true;
      console.log(`[LMS] Registration confirmation email flow completed for ${userEntry.email}`);
    } catch (emailErr) {
      emailError = emailErr.message || "Email delivery failed";
      console.error(
        `[LMS] Registration succeeded for ${userEntry.email}, but confirmation email failed:`,
        {
          code: emailErr.code || "UNKNOWN",
          responseCode: emailErr.responseCode || null,
          response: emailErr.response || null,
          message: emailErr.message,
        }
      );
    }

    // Returning response
    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Account created successfully! A confirmation email has been sent to your email address."
        : "Account created, but the confirmation email could not be sent. Please verify your email or check server SMTP logs.",
      emailSent,
      ...(emailError ? { emailError } : {}),
      user: userObj,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address is already registered.",
        errors: {
          email: "This email address is already registered.",
        },
      });
    }
    console.error("[LMS] Error in user signup:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.login = async (req, res) => {
  try {
    // Extracting data from request
    const { email, password } = req.body || {};

    // Validating email and password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields while login",
      });
    }

    // Checking if user exists (case-insensitive)
    const user = await findUserByEmailInsensitive(String(email));
    if (!user) {
      return res.status(401).json({
        success: false,
        message: `Unable to find user registered with ${email}`,
      });
    }

    // Matching password using bcrypt
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (isPasswordMatch) {
      // Generate jwt token
      const payload = {
        email: user.email,
        id: user._id,
        role: user.role,
        tokenVersion: user.tokenVersion || 0,
      };
      const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, {
        expiresIn: "2h",
      });

      const userObj = user.toObject();
      delete userObj.password;
      userObj.token = token;

      const options = {
        expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        httpOnly: true,
      };

      return res.cookie("jwtToken", token, options).status(200).json({
        success: true,
        token: token,
        user: userObj,
        message: "User logged in successfully",
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Incorrect password",
      });
    }
  } catch (err) {
    console.error("[LMS] Error in login:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to log in",
      error: err.message,
    });
  }
};

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;

exports.sendForgotPasswordOtp = async (req, res) => {
  try {
    const { email } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
        errors: { email: "Email address is required." },
      });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
        errors: { email: "Please enter a valid email address." },
      });
    }

    const GENERIC_MESSAGE =
      "If an account with that email address exists, a 6-digit verification OTP has been sent. Please check your email.";

    const user = await findUserByEmailInsensitive(normalizedEmail);
    if (!user) {
      // Do not reveal whether an email exists in MongoDB
      return res.status(200).json({
        success: true,
        message: GENERIC_MESSAGE,
        expiresInSeconds: 300,
      });
    }

    // Generate cryptographically secure 6-digit OTP and store only its SHA-256 hash
    const otp = crypto.randomInt(100000, 1000000).toString();
    user.resetOtpHash = hashSecret(otp);
    user.resetOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    user.resetOtpAttempts = 0;
    user.resetOtpVerified = false;
    user.resetOtpVerifyTokenHash = null;
    user.resetOtpVerifyExpires = null;
    await user.save();

    try {
      await sendPasswordOtpEmail({
        username: user.username,
        email: user.email,
        otp,
      });
    } catch (emailErr) {
      user.resetOtpHash = null;
      user.resetOtpExpires = null;
      user.resetOtpAttempts = 0;
      user.resetOtpVerified = false;
      await user.save();

      console.error(`[LMS] OTP email delivery failed for ${user.email}:`, emailErr.message);
      return res.status(500).json({
        success: false,
        message: "Unable to send verification OTP right now. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message: GENERIC_MESSAGE,
      expiresInSeconds: 300,
    });
  } catch (err) {
    console.error("[LMS] Error in sendForgotPasswordOtp:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.verifyForgotPasswordOtp = async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const otpStr = typeof otp === "string" ? otp.trim() : String(otp || "").trim();

    const errors = {};
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!/^\d{6}$/.test(otpStr)) {
      errors.otp = "Please enter the valid 6-digit OTP sent to your email.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const user = await findUserByEmailInsensitive(normalizedEmail);
    if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Please request a new 6-digit code.",
        errors: { otp: "Invalid or expired OTP." },
      });
    }

    if (new Date(user.resetOtpExpires) <= new Date()) {
      user.resetOtpHash = null;
      user.resetOtpExpires = null;
      user.resetOtpAttempts = 0;
      user.resetOtpVerified = false;
      await user.save();

      return res.status(400).json({
        success: false,
        message: "This OTP has expired. Please request a new 6-digit code.",
        errors: { otp: "OTP has expired. Please resend a new code." },
      });
    }

    if ((user.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.resetOtpHash = null;
      user.resetOtpExpires = null;
      user.resetOtpVerified = false;
      await user.save();

      return res.status(429).json({
        success: false,
        message: "Too many incorrect OTP attempts. Please request a new OTP.",
        errors: { otp: "Too many incorrect attempts. Please request a new OTP." },
      });
    }

    const incomingOtpHash = hashSecret(otpStr);
    if (!safeHashEqual(incomingOtpHash, user.resetOtpHash)) {
      const nextAttempts = (user.resetOtpAttempts || 0) + 1;
      user.resetOtpAttempts = nextAttempts;

      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        user.resetOtpHash = null;
        user.resetOtpExpires = null;
        user.resetOtpVerified = false;
        await user.save();

        return res.status(429).json({
          success: false,
          message: "Too many incorrect OTP attempts. Please request a new OTP.",
          errors: { otp: "Maximum attempts reached. Please request a new OTP." },
        });
      }

      await user.save();
      const remaining = MAX_OTP_ATTEMPTS - nextAttempts;
      return res.status(400).json({
        success: false,
        message: `Invalid OTP code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
        errors: {
          otp: `Invalid OTP code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
        },
      });
    }

    // OTP verified: consume OTP immediately (single-use) and issue short-lived verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    user.resetOtpVerified = true;
    user.resetOtpHash = null;
    user.resetOtpAttempts = 0;
    user.resetOtpVerifyTokenHash = hashSecret(verificationToken);
    user.resetOtpVerifyExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully. Please set your new password.",
      verificationToken,
    });
  } catch (err) {
    console.error("[LMS] Error in verifyForgotPasswordOtp:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.changePasswordWithOtp = async (req, res) => {
  try {
    const { email, verificationToken, password, confirmPassword } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const tokenStr =
      typeof verificationToken === "string" ? verificationToken.trim() : "";
    const passwordStr = typeof password === "string" ? password : "";
    const confirmPasswordStr =
      typeof confirmPassword === "string" ? confirmPassword : "";

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail) || !tokenStr) {
      return res.status(403).json({
        success: false,
        message: "OTP verification is required before changing your password.",
      });
    }

    const errors = {};
    if (!passwordStr) {
      errors.password = "New password is required.";
    } else if (passwordStr.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    }

    if (!confirmPasswordStr) {
      errors.confirmPassword = "Confirm new password is required.";
    } else if (passwordStr !== confirmPasswordStr) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const user = await findUserByEmailInsensitive(normalizedEmail);
    const incomingTokenHash = hashSecret(tokenStr);

    if (
      !user ||
      !user.resetOtpVerified ||
      !user.resetOtpVerifyTokenHash ||
      !user.resetOtpVerifyExpires ||
      new Date(user.resetOtpVerifyExpires) <= new Date() ||
      !safeHashEqual(incomingTokenHash, user.resetOtpVerifyTokenHash)
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Your OTP verification has expired or is invalid. Please request and verify a new OTP.",
      });
    }

    // Hash new password using configured bcrypt salt rounds
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10;
    const hashedPassword = await bcrypt.hash(passwordStr, saltRounds);

    // Update password, clear all OTP state (single-use), and invalidate existing JWT sessions
    user.password = hashedPassword;
    user.resetOtpHash = null;
    user.resetOtpExpires = null;
    user.resetOtpAttempts = 0;
    user.resetOtpVerified = false;
    user.resetOtpVerifyTokenHash = null;
    user.resetOtpVerifyExpires = null;
    user.passwordChangedAt = new Date();
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    console.log(`[LMS] Password updated via OTP verification for ${user.email}`);

    // Automatically send password change confirmation email
    let emailSent = false;
    let emailError = null;
    try {
      await sendPasswordChangedConfirmationEmail({
        username: user.username,
        email: user.email,
      });
      emailSent = true;
    } catch (emailErr) {
      emailError = emailErr.message || "Confirmation email delivery failed";
      console.error(
        `[LMS] Password updated for ${user.email}, but confirmation email failed:`,
        emailErr.message
      );
    }

    return res.status(200).json({
      success: true,
      emailSent,
      ...(emailError ? { emailError } : {}),
      message: emailSent
        ? "Your password has been changed successfully. A confirmation email has been sent."
        : "Your password has been changed successfully, though the confirmation email could not be sent.",
    });
  } catch (err) {
    console.error("[LMS] Error in changePasswordWithOtp:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
