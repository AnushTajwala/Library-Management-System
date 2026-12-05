const express = require("express");
const router = express.Router();

const {
  getBorrowerPaymentSummary,
  getFineCheckoutDetails,
  processDemoPayment,
  getPaymentByTransactionId,
  downloadPaymentReceipt,
  getAdminPayments,
} = require("../controllers/Payment");

const { auth, isBorrower, isLibrarian } = require("../middleware/auth");

// Borrower payment routes
router.get("/my-summary", auth, isBorrower, getBorrowerPaymentSummary);
router.get("/fine/:fineId", auth, isBorrower, getFineCheckoutDetails);
router.post("/process", auth, isBorrower, processDemoPayment);

// Admin read-only inspection route
router.get("/admin/all", auth, isLibrarian, getAdminPayments);

// Shared authenticated payment lookup & PDF receipt (ownership or Librarian verified in controller)
router.get("/receipt/:transactionId", auth, downloadPaymentReceipt);
router.get("/:transactionId", auth, getPaymentByTransactionId);

module.exports = router;
