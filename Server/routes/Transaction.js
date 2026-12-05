const express = require("express");
const router = express.Router();

const {
  borrowBook,
  returnBook,
  getTransactions,
  getAllTransactions,
  updateFineStatus,
} = require("../controllers/Transactions");

const { auth, isLibrarian } = require("../middleware/auth");

// Borrower & Authenticated routes
router.get("/getTransactions/get=:userId", auth, getTransactions);
router.post("/borrow", auth, borrowBook);
router.post("/return", auth, returnBook);

// Librarian management routes
router.get("/all", auth, isLibrarian, getAllTransactions);
router.put("/fine/:transactionId", auth, isLibrarian, updateFineStatus);

module.exports = router;
