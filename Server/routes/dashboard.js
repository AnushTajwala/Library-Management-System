const express = require("express");
const router = express.Router();

const {
  getStats,
  getCharts,
  getRecentTransactions,
  getMembers,
  deleteMember,
} = require("../controllers/Dashboard");

const { auth, isLibrarian } = require("../middleware/auth");

// All dashboard endpoints are restricted to authenticated Librarians
router.get("/stats", auth, isLibrarian, getStats);
router.get("/charts", auth, isLibrarian, getCharts);
router.get("/recent-transactions", auth, isLibrarian, getRecentTransactions);
router.get("/members", auth, isLibrarian, getMembers);
router.delete("/members/:userId", auth, isLibrarian, deleteMember);

module.exports = router;
