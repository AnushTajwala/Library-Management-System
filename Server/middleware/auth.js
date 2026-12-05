const jwt = require("jsonwebtoken");
require("dotenv").config();
const User = require("../models/User");

//auth
exports.auth = async (req, res, next) => {
  try {
    //extracting token from request (cookies, body, or Authorization header)
    const authHeader = req.header("Authorization");
    const token =
      req.cookies?.jwtToken ||
      req.body?.token ||
      (authHeader ? authHeader.replace("Bearer ", "") : null);

    //if token missing
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "JWT token is missing",
      });
    }

    //validating token
    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
      const dbUser = await User.findById(decode.id);
      if (!dbUser) {
        return res.status(401).json({
          success: false,
          message: "User account no longer exists. Please sign in again.",
        });
      }

      if (
        typeof decode.tokenVersion === "number" &&
        (dbUser.tokenVersion || 0) !== decode.tokenVersion
      ) {
        return res.status(401).json({
          success: false,
          message: "Session expired after password reset. Please sign in again.",
        });
      }

      if (
        dbUser.passwordChangedAt &&
        decode.iat &&
        decode.iat < Math.floor(new Date(dbUser.passwordChangedAt).getTime() / 1000)
      ) {
        return res.status(401).json({
          success: false,
          message: "Session expired after password change. Please sign in again.",
        });
      }

      req.user = decode;
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Error occurred while verifying jwt token",
      });
    }
    next();
  } catch (err) {
    console.error("[LMS] Auth middleware error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Error occurred while authenticating user",
      error: err.message,
    });
  }
};

//authorize
exports.isBorrower = async (req, res, next) => {
  try {
    if (req.user.role !== "Borrower") {
      return res.status(403).json({
        success: false,
        message: "This is a protected route for borrowers only",
      });
    }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "User's role cannot be verified",
    });
  }
};

exports.isLibrarian = async (req, res, next) => {
  try {
    if (req.user.role !== "Librarian") {
      return res.status(403).json({
        success: false,
        message: "This is a protected route for Librarian only",
      });
    }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "User's role cannot be verified",
    });
  }
};
