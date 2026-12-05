const Transactions = require("../models/Transactions");
const Users = require("../models/User");
const Book = require("../models/Books");

// Helper to compute dynamic fine and overdue status for any transaction
const formatTransactionData = (transactionDoc, dailyFine) => {
  const t = transactionDoc.toObject ? transactionDoc.toObject() : { ...transactionDoc };
  const now = new Date();

  if (!t.returnedDate) {
    const dueTime = new Date(t.dueDate).getTime();
    const nowTime = now.getTime();

    if (nowTime > dueTime) {
      const diffTime = nowTime - dueTime;
      const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      t.dynamicStatus = "Overdue";
      t.overdueDays = overdueDays;
      t.dynamicFine = overdueDays * dailyFine;
      t.daysRemaining = 0;
    } else {
      const diffTime = dueTime - nowTime;
      const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      t.daysRemaining = daysRemaining;
      t.dynamicStatus = daysRemaining <= 3 ? "Due Soon" : "On Time";
      t.overdueDays = 0;
      t.dynamicFine = 0;
    }
  } else {
    t.dynamicStatus = "Returned";
    t.dynamicFine = t.fine || 0;
  }
  return t;
};

exports.borrowBook = async (req, res) => {
  try {
    const { userId, bookId } = req.body;
    if (!userId || !bookId) {
      return res.status(400).json({
        success: false,
        message: "Please provide all details",
      });
    }

    // Verify user exists
    const user = await Users.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Verify book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    // Check book availability
    if (book.availability === false || book.issued >= book.copies) {
      return res.status(400).json({
        success: false,
        message: "This book is currently out of stock",
      });
    }

    // Check if the user already has an active (unreturned) copy of this book
    const existingLoan = await Transactions.findOne({
      book: bookId,
      userId: userId,
      returnedDate: null,
    });
    if (existingLoan) {
      return res.status(400).json({
        success: false,
        message: "You currently have an active loan for this book",
      });
    }

    // Calculate loan period and due date
    const loanDays = parseInt(process.env.LOAN_PERIOD_DAYS, 10) || 14;
    const borrowedDate = new Date();
    const dueDate = new Date(borrowedDate.getTime() + loanDays * 24 * 60 * 60 * 1000);

    const transaction = await Transactions.create({
      userId,
      book: bookId,
      borrowedDate,
      dueDate,
      status: "Active",
      fine: 0,
      fineStatus: "Pending",
    });

    // Update book inventory
    const updatedBook = await Book.findByIdAndUpdate(
      bookId,
      { $inc: { issued: 1 } },
      { new: true }
    );
    if (updatedBook && updatedBook.issued >= updatedBook.copies) {
      updatedBook.availability = false;
      await updatedBook.save();
    }

    return res.status(200).json({
      success: true,
      message: "Book borrowed successfully",
      data: transaction,
    });
  } catch (err) {
    console.error("[LMS] Error borrowing book:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
};

exports.returnBook = async (req, res) => {
  try {
    const { userId, bookId, transactionId } = req.body;
    if ((!userId || !bookId) && !transactionId) {
      return res.status(400).json({
        success: false,
        message: "Please provide book and user details",
      });
    }

    // Find active transaction
    let query = { returnedDate: null };
    if (transactionId) {
      query._id = transactionId;
    } else {
      query.userId = userId;
      query.book = bookId;
    }

    const borrowedBook = await Transactions.findOne(query).populate("book");
    if (!borrowedBook) {
      return res.status(400).json({
        success: false,
        message: "No active borrowing record found for this book",
      });
    }

    const returnedDate = new Date();
    const dueDate = new Date(borrowedBook.dueDate);
    const dailyFine = parseInt(process.env.DAILY_FINE, 10) || 10;
    let fine = 0;

    if (returnedDate.getTime() > dueDate.getTime()) {
      const diffTime = returnedDate.getTime() - dueDate.getTime();
      const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fine = Math.max(0, overdueDays * dailyFine);
    }

    borrowedBook.returnedDate = returnedDate;
    borrowedBook.status = "Returned";
    borrowedBook.fine = fine;
    borrowedBook.fineStatus = fine > 0 ? "Pending" : "Paid";
    if (fine === 0) {
      borrowedBook.finePaidAt = returnedDate;
    }
    await borrowedBook.save();

    // Update book inventory
    const actualBookId = borrowedBook.book._id || borrowedBook.book;
    const updatedBook = await Book.findByIdAndUpdate(
      actualBookId,
      { $inc: { issued: -1 } },
      { new: true }
    );
    if (updatedBook && updatedBook.issued < updatedBook.copies) {
      updatedBook.availability = true;
      await updatedBook.save();
    }

    const message =
      fine > 0
        ? `Book returned successfully. Late fine: ₹${fine}`
        : "Book returned successfully";

    return res.status(200).json({
      success: true,
      message,
      data: borrowedBook,
      fine,
    });
  } catch (err) {
    console.error("[LMS] Error returning book:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Please provide user ID",
      });
    }

    const dailyFine = parseInt(process.env.DAILY_FINE, 10) || 10;
    const transactions = await Transactions.find({ userId })
      .sort({ createdAt: -1 })
      .populate("book");

    const formatted = transactions.map((t) => formatTransactionData(t, dailyFine));

    return res.status(200).json({
      success: true,
      message: "Transactions fetched successfully",
      data: formatted,
    });
  } catch (err) {
    console.error("[LMS] Error getting transactions:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
};

// Librarian: Get all transactions across library with filters & search
exports.getAllTransactions = async (req, res) => {
  try {
    const { status, search } = req.query;
    const dailyFine = parseInt(process.env.DAILY_FINE, 10) || 10;

    let query = {};
    if (status && status !== "All") {
      if (status === "Active") {
        query.returnedDate = null;
      } else if (status === "Returned") {
        query.returnedDate = { $ne: null };
      } else if (status === "Overdue") {
        query.returnedDate = null;
        query.dueDate = { $lt: new Date() };
      }
    }

    const transactions = await Transactions.find(query)
      .sort({ createdAt: -1 })
      .populate("book")
      .populate("userId", "username email role");

    let formatted = transactions.map((t) => formatTransactionData(t, dailyFine));

    if (search && search.trim() !== "") {
      const q = search.toLowerCase();
      formatted = formatted.filter(
        (t) =>
          t.book?.title?.toLowerCase().includes(q) ||
          t.book?.isbn?.toLowerCase().includes(q) ||
          t.userId?.username?.toLowerCase().includes(q) ||
          t.userId?.email?.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      message: "All transactions fetched successfully",
      data: formatted,
    });
  } catch (err) {
    console.error("[LMS] Error fetching all transactions:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Librarian: Update fine status (Paid / Waived)
exports.updateFineStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { status } = req.body; // "Paid" or "Waived"

    if (!["Paid", "Waived", "Pending"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fine status",
      });
    }

    const transaction = await Transactions.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    transaction.fineStatus = status;
    if (status === "Paid" || status === "Waived") {
      transaction.finePaidAt = new Date();
    }
    await transaction.save();

    return res.status(200).json({
      success: true,
      message: `Fine marked as ${status}`,
      data: transaction,
    });
  } catch (err) {
    console.error("[LMS] Error updating fine status:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
