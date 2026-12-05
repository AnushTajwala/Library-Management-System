const crypto = require("crypto");
const mongoose = require("mongoose");
const PDFDocument = require("pdfkit");
const Payment = require("../models/Payment");
const Transaction = require("../models/Transactions");
const User = require("../models/User");
const { sendPaymentConfirmationEmail } = require("../utils/sendEmail");

const VALID_METHODS = ["UPI", "Debit Card", "Credit Card", "Net Banking"];

const buildFineDescription = (tx) => {
  const bookTitle = tx.book?.title || "Library Volume";
  if (tx.dueDate && tx.returnedDate) {
    const diff = new Date(tx.returnedDate).getTime() - new Date(tx.dueDate).getTime();
    const overdueDays = Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    return `Late return fine for "${bookTitle}" (${overdueDays} ${
      overdueDays === 1 ? "day" : "days"
    } overdue)`;
  }
  return `Library overdue fine for "${bookTitle}"`;
};

// 1. Borrower Fines & Payments Summary
exports.getBorrowerPaymentSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const dailyFine = parseInt(process.env.DAILY_FINE, 10) || 10;
    const now = new Date();

    const [transactions, payments] = await Promise.all([
      Transaction.find({ userId }).sort({ createdAt: -1 }).populate("book"),
      Payment.find({ userId }).sort({ paymentDate: -1, createdAt: -1 }),
    ]);

    const pendingFines = [];
    const accruingOverdueLoans = [];
    let totalOutstandingFine = 0;

    transactions.forEach((tx) => {
      if (tx.returnedDate && tx.fine > 0 && tx.fineStatus === "Pending") {
        totalOutstandingFine += tx.fine;
        pendingFines.push({
          _id: tx._id,
          bookTitle: tx.book?.title || "Unknown Volume",
          bookAuthor: tx.book?.author || "",
          fineAmount: tx.fine,
          fineReason: buildFineDescription(tx),
          dueDate: tx.dueDate,
          returnedDate: tx.returnedDate,
          fineStatus: tx.fineStatus,
        });
      } else if (!tx.returnedDate && now > new Date(tx.dueDate)) {
        const overdueDays = Math.ceil(
          (now.getTime() - new Date(tx.dueDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        accruingOverdueLoans.push({
          _id: tx._id,
          bookTitle: tx.book?.title || "Unknown Volume",
          dueDate: tx.dueDate,
          overdueDays,
          estimatedFine: overdueDays * dailyFine,
        });
      }
    });

    const successfulPayments = payments.filter((p) => p.paymentStatus === "Success");
    const totalAmountPaid = successfulPayments.reduce(
      (sum, p) => sum + (p.amount || 0),
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        totalOutstandingFine,
        totalAmountPaid,
        pendingPaymentsCount: pendingFines.length,
        pendingFines,
        accruingOverdueLoans,
        paymentHistory: payments,
      },
    });
  } catch (err) {
    console.error("[LMS] Error in getBorrowerPaymentSummary:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load fines and payment summary",
    });
  }
};

// 2. Get Fine Checkout Details (Ownership + Pending Check)
exports.getFineCheckoutDetails = async (req, res) => {
  try {
    const { fineId } = req.params;
    if (!fineId || !mongoose.Types.ObjectId.isValid(fineId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fine ID",
      });
    }

    const tx = await Transaction.findById(fineId)
      .populate("book")
      .populate("userId", "username email");

    if (!tx) {
      return res.status(404).json({
        success: false,
        message: "Fine record not found",
      });
    }

    if (String(tx.userId?._id || tx.userId) !== String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this fine",
      });
    }

    if (!tx.returnedDate) {
      return res.status(400).json({
        success: false,
        message: "Please return this overdue book first to finalize the fine amount",
      });
    }

    if (!tx.fine || tx.fine <= 0) {
      return res.status(400).json({
        success: false,
        message: "No fine is due on this transaction",
      });
    }

    if (tx.fineStatus !== "Pending") {
      return res.status(409).json({
        success: false,
        message: `This fine is already marked as ${tx.fineStatus}`,
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        fineId: tx._id,
        memberName: tx.userId?.username || "Member",
        memberEmail: tx.userId?.email || "",
        bookTitle: tx.book?.title || "Library Volume",
        fineDescription: buildFineDescription(tx),
        amountPayable: tx.fine,
        dueDate: tx.dueDate,
        returnedDate: tx.returnedDate,
        fineStatus: tx.fineStatus,
        isDemoMode: true,
      },
    });
  } catch (err) {
    console.error("[LMS] Error in getFineCheckoutDetails:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load checkout details",
    });
  }
};

// 3. Process Demo Payment (Backend-Authoritative Amount & Status)
exports.processDemoPayment = async (req, res) => {
  let createdPayment = null;

  try {
    const { fineId, paymentMethod, simulateOutcome = "success" } = req.body || {};

    if (!fineId || !mongoose.Types.ObjectId.isValid(fineId)) {
      return res.status(400).json({
        success: false,
        message: "Valid fine ID is required",
      });
    }

    if (!VALID_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid payment method (UPI, Debit Card, Credit Card, or Net Banking)",
      });
    }

    if (!["success", "failed"].includes(simulateOutcome)) {
      return res.status(400).json({
        success: false,
        message: "Invalid demo simulation outcome",
      });
    }

    const [user, fineTx] = await Promise.all([
      User.findById(req.user.id),
      Transaction.findById(fineId).populate("book"),
    ]);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Member account not found",
      });
    }

    if (!fineTx) {
      return res.status(404).json({
        success: false,
        message: "Fine record not found",
      });
    }

    // Verify borrower owns this fine
    if (String(fineTx.userId) !== String(user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to pay another member's fine",
      });
    }

    if (!fineTx.returnedDate) {
      return res.status(400).json({
        success: false,
        message: "Return the overdue book before paying the fine",
      });
    }

    if (!fineTx.fine || fineTx.fine <= 0) {
      return res.status(400).json({
        success: false,
        message: "There is no payable fine on this record",
      });
    }

    if (fineTx.fineStatus === "Paid") {
      return res.status(409).json({
        success: false,
        message: "This fine has already been paid",
      });
    }

    if (fineTx.fineStatus !== "Pending") {
      return res.status(409).json({
        success: false,
        message: `This fine cannot be paid (current status: ${fineTx.fineStatus})`,
      });
    }

    // Prevent duplicate payment if a successful payment already exists for this fine
    const existingSuccess = await Payment.findOne({
      fineId: fineTx._id,
      paymentStatus: "Success",
    });
    if (existingSuccess) {
      return res.status(409).json({
        success: false,
        message: "Duplicate payment prevented: this fine has already been paid",
      });
    }

    // Always use authoritative amount from MongoDB (never trust client amount)
    const authoritativeAmount = fineTx.fine;
    const bookTitle = fineTx.book?.title || "Library Volume";
    const fineDescription = buildFineDescription(fineTx);
    const paymentDate = new Date();
    const transactionId = `LIB-DEMO-${Date.now()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;
    const receiptNumber = `RCPT-${paymentDate.getFullYear()}-${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    // Create payment record in Pending state first
    createdPayment = await Payment.create({
      userId: user._id,
      memberName: user.username,
      memberEmail: user.email,
      fineId: fineTx._id,
      bookTitle,
      fineDescription,
      receiptNumber,
      transactionId,
      amount: authoritativeAmount,
      paymentMethod,
      paymentStatus: "Pending",
      isDemo: true,
      paymentDate,
    });

    // Simulate failed payment outcome
    if (simulateOutcome === "failed") {
      createdPayment.paymentStatus = "Failed";
      createdPayment.failureReason =
        "Simulated payment decline (Demo Payment Mode). Fine remains pending.";
      await createdPayment.save();

      console.log(
        `[LMS][Payment] Demo payment FAILED -> Tx: ${transactionId} | Member: ${user.email} | FineId: ${fineTx._id}`
      );

      return res.status(200).json({
        success: false,
        paymentStatus: "Failed",
        emailSent: false,
        message:
          "Demo payment failed. No money was transferred and your fine remains pending.",
        data: createdPayment,
      });
    }

    // Atomically transition fine from Pending -> Paid to prevent concurrent duplicate payments
    const updatedFine = await Transaction.findOneAndUpdate(
      {
        _id: fineTx._id,
        userId: user._id,
        fineStatus: "Pending",
        fine: { $gt: 0 },
      },
      {
        $set: {
          fineStatus: "Paid",
          finePaidAt: paymentDate,
        },
      },
      { new: true }
    );

    if (!updatedFine) {
      createdPayment.paymentStatus = "Failed";
      createdPayment.failureReason = "Duplicate payment blocked: fine already settled.";
      await createdPayment.save();

      return res.status(409).json({
        success: false,
        message: "This fine has already been paid",
      });
    }

    createdPayment.paymentStatus = "Success";
    await createdPayment.save();

    console.log(
      `[LMS][Payment] Demo payment SUCCESS -> Tx: ${transactionId} | Member: ${user.email} | Amount: ₹${authoritativeAmount} | Method: ${paymentMethod}`
    );

    // Send confirmation email ONLY on successful payment
    let emailSent = false;
    let emailError = null;
    try {
      await sendPaymentConfirmationEmail({
        memberName: user.username,
        memberEmail: user.email,
        amount: authoritativeAmount,
        transactionId,
        paymentMethod,
        paymentDate,
        bookTitle,
      });
      emailSent = true;
    } catch (emailErr) {
      emailError = emailErr.message || "Payment confirmation email delivery failed";
      console.error(
        `[LMS][Payment] Payment ${transactionId} succeeded, but confirmation email failed:`,
        emailErr.message
      );
    }

    return res.status(200).json({
      success: true,
      paymentStatus: "Success",
      emailSent,
      ...(emailError ? { emailError } : {}),
      message: emailSent
        ? "Demo payment successful! A confirmation email has been sent."
        : "Demo payment successful! Confirmation email delivery failed.",
      data: createdPayment,
    });
  } catch (err) {
    // Handle MongoDB duplicate key race condition on partial unique index
    if (err && err.code === 11000) {
      if (createdPayment && createdPayment._id) {
        await Payment.findByIdAndUpdate(createdPayment._id, {
          paymentStatus: "Failed",
          failureReason: "Duplicate payment prevented by database constraint.",
        }).catch(() => {});
      }
      return res.status(409).json({
        success: false,
        message: "This fine has already been paid",
      });
    }

    console.error("[LMS] Error in processDemoPayment:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process demo payment",
    });
  }
};

// 4. Get Single Payment Record (Owner Borrower or Librarian only)
exports.getPaymentByTransactionId = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const query = mongoose.Types.ObjectId.isValid(transactionId)
      ? { $or: [{ transactionId }, { _id: transactionId }] }
      : { transactionId };

    const payment = await Payment.findOne(query);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    if (
      req.user.role !== "Librarian" &&
      String(payment.userId) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this payment record",
      });
    }

    return res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (err) {
    console.error("[LMS] Error in getPaymentByTransactionId:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// 5. Download PDF Receipt for Successful Demo Payment
exports.downloadPaymentReceipt = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const payment = await Payment.findOne({ transactionId });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment receipt not found",
      });
    }

    if (
      req.user.role !== "Librarian" &&
      String(payment.userId) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to download this receipt",
      });
    }

    if (payment.paymentStatus !== "Success") {
      return res.status(400).json({
        success: false,
        message: "PDF receipts are only available for successful payments",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="LIBRARIA-Receipt-${payment.transactionId}.pdf"`
    );

    const doc = new PDFDocument({ size: "A4", margin: 50 });
    doc.pipe(res);

    // Header bar
    doc.rect(0, 0, doc.page.width, 105).fill("#172033");
    doc.rect(0, 105, doc.page.width, 5).fill("#C9A227");

    doc
      .fillColor("#C9A227")
      .font("Helvetica-Bold")
      .fontSize(22)
      .text("LIBRARIA", 50, 32);

    doc
      .fillColor("#FFFDF9")
      .font("Helvetica")
      .fontSize(10)
      .text("LIBRARIA Library Management System", 50, 60)
      .text("OFFICIAL DEMO PAYMENT RECEIPT", 50, 75);

    // Demo transaction banner
    doc.rect(50, 130, doc.page.width - 100, 34).fillAndStroke("#FCF9EE", "#C9A227");
    doc
      .fillColor("#8C6618")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text("DEMO TRANSACTION - NO REAL MONEY TRANSFERRED.", 65, 142, {
        align: "center",
        width: doc.page.width - 130,
      });

    // Receipt metadata & table
    const formattedDate = new Date(payment.paymentDate).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const rows = [
      ["Receipt Number", payment.receiptNumber],
      ["Transaction ID", payment.transactionId],
      ["Member Name", payment.memberName],
      ["Member Email", payment.memberEmail],
      ["Book Name", payment.bookTitle || "Library Volume"],
      ["Fine Description", payment.fineDescription || "Overdue Fine"],
      ["Amount Paid", `INR ${payment.amount}.00 (Demo)`],
      ["Payment Method", `${payment.paymentMethod} (Demo Mode)`],
      ["Payment Date", formattedDate],
      ["Payment Status", `${payment.paymentStatus.toUpperCase()} (DEMO)`],
    ];

    let y = 190;
    doc
      .fillColor("#172033")
      .font("Helvetica-Bold")
      .fontSize(13)
      .text("Payment & Fine Details", 50, y);

    y += 24;
    rows.forEach(([label, value], index) => {
      const bgColor = index % 2 === 0 ? "#FAF7F0" : "#FFFFFF";
      doc.rect(50, y, doc.page.width - 100, 30).fillAndStroke(bgColor, "#EFE9DC");

      doc
        .fillColor("#64748B")
        .font("Helvetica-Bold")
        .fontSize(10)
        .text(label, 65, y + 10, { width: 155 });

      doc
        .fillColor(label === "Payment Status" ? "#204B37" : "#172033")
        .font(label === "Transaction ID" || label === "Receipt Number" ? "Courier-Bold" : "Helvetica")
        .fontSize(10)
        .text(String(value), 230, y + 10, { width: doc.page.width - 295 });

      y += 30;
    });

    // Footer note
    y += 28;
    doc
      .fillColor("#64748B")
      .font("Helvetica")
      .fontSize(9)
      .text(
        "This document is an automatically generated simulated receipt from LIBRARIA Library Management System for academic demonstration purposes. DEMO TRANSACTION - NO REAL MONEY TRANSFERRED.",
        50,
        y,
        { width: doc.page.width - 100, align: "center" }
      );

    doc.end();
  } catch (err) {
    console.error("[LMS] Error generating PDF receipt:", err.message);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate PDF receipt",
      });
    }
  }
};

// 6. Admin Payment Dashboard (Read-only Inspection + Filters)
exports.getAdminPayments = async (req, res) => {
  try {
    const { search, status, method, startDate, endDate } = req.query;

    const [allPayments, pendingFineTxs] = await Promise.all([
      Payment.find({}).sort({ paymentDate: -1, createdAt: -1 }),
      Transaction.find({
        returnedDate: { $ne: null },
        fine: { $gt: 0 },
        fineStatus: "Pending",
      }),
    ]);

    const totalPayments = allPayments.length;
    const totalSuccessfulCollections = allPayments
      .filter((p) => p.paymentStatus === "Success")
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalFailedTransactions = allPayments.filter(
      (p) => p.paymentStatus === "Failed"
    ).length;
    const totalPendingFinesAmount = pendingFineTxs.reduce(
      (sum, tx) => sum + (tx.fine || 0),
      0
    );

    let filtered = allPayments;

    if (status && status !== "All") {
      filtered = filtered.filter((p) => p.paymentStatus === status);
    }

    if (method && method !== "All") {
      filtered = filtered.filter((p) => p.paymentMethod === method);
    }

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      if (!Number.isNaN(start.getTime())) {
        filtered = filtered.filter((p) => new Date(p.paymentDate) >= start);
      }
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (!Number.isNaN(end.getTime())) {
        filtered = filtered.filter((p) => new Date(p.paymentDate) <= end);
      }
    }

    if (search && search.trim() !== "") {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.memberName?.toLowerCase().includes(q) ||
          p.memberEmail?.toLowerCase().includes(q) ||
          p.transactionId?.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      stats: {
        totalPayments,
        totalSuccessfulCollections,
        totalPendingFines: totalPendingFinesAmount,
        pendingFinesCount: pendingFineTxs.length,
        totalFailedTransactions,
      },
      data: filtered,
    });
  } catch (err) {
    console.error("[LMS] Error in getAdminPayments:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load admin payment records",
    });
  }
};
