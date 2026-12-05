const mongoose = require("mongoose");
const Book = require("../models/Books");
const Transaction = require("../models/Transactions");
const User = require("../models/User");
const { sendMemberGoodbyeEmail } = require("../utils/sendEmail");

// 1. Dashboard Key Metric Summary
exports.getStats = async (req, res) => {
  try {
    const dailyFine = parseInt(process.env.DAILY_FINE, 10) || 10;
    const now = new Date();

    // Books aggregation
    const books = await Book.find({});
    const totalTitles = books.length;
    let totalCopies = 0;
    let borrowedCopies = 0;

    books.forEach((b) => {
      totalCopies += b.copies || 0;
      borrowedCopies += b.issued || 0;
    });
    const availableCopies = Math.max(0, totalCopies - borrowedCopies);

    // Members count
    const totalMembers = await User.countDocuments({ role: "Borrower" });
    const totalLibrarians = await User.countDocuments({ role: "Librarian" });

    // Active & Overdue loans count
    const activeTransactions = await Transaction.find({ returnedDate: null });
    let overdueCount = 0;
    let dynamicOverdueFine = 0;

    activeTransactions.forEach((t) => {
      if (now > new Date(t.dueDate)) {
        overdueCount += 1;
        const diffTime = now.getTime() - new Date(t.dueDate).getTime();
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        dynamicOverdueFine += days * dailyFine;
      }
    });

    // Fines aggregation
    const returnedWithFines = await Transaction.find({ fine: { $gt: 0 } });
    let totalAssessedFines = dynamicOverdueFine;
    let totalCollectedFines = 0;
    let pendingFines = dynamicOverdueFine;

    returnedWithFines.forEach((t) => {
      totalAssessedFines += t.fine;
      if (t.fineStatus === "Paid") {
        totalCollectedFines += t.fine;
      } else if (t.fineStatus === "Pending") {
        pendingFines += t.fine;
      }
    });

    return res.status(200).json({
      success: true,
      data: {
        totalTitles,
        totalBooks: totalCopies,
        availableBooks: availableCopies,
        borrowedBooks: borrowedCopies,
        totalMembers,
        totalLibrarians,
        overdueBooks: overdueCount,
        activeLoans: activeTransactions.length,
        totalFines: totalAssessedFines,
        collectedFines: totalCollectedFines,
        pendingFines,
      },
    });
  } catch (err) {
    console.error("[LMS] Error in getStats:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// 2. Dashboard Analytics Charts
exports.getCharts = async (req, res) => {
  try {
    const now = new Date();

    // A. Borrowing Activity for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const pastTransactions = await Transaction.find({
      borrowedDate: { $gte: sevenDaysAgo },
    });

    // Days map
    const daysMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      daysMap[key] = { date: key, borrowed: 0, returned: 0 };
    }

    pastTransactions.forEach((t) => {
      const bKey = new Date(t.borrowedDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      if (daysMap[bKey]) {
        daysMap[bKey].borrowed += 1;
      }
      if (t.returnedDate && new Date(t.returnedDate) >= sevenDaysAgo) {
        const rKey = new Date(t.returnedDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        if (daysMap[rKey]) {
          daysMap[rKey].returned += 1;
        }
      }
    });

    const borrowingActivity = Object.values(daysMap);

    // B. Books by Genre
    const books = await Book.find({});
    const genreMap = {};
    books.forEach((b) => {
      const genre = b.genre ? b.genre.trim() : "Uncategorized";
      if (!genreMap[genre]) {
        genreMap[genre] = { name: genre, count: 0, copies: 0, borrowed: 0 };
      }
      genreMap[genre].count += 1;
      genreMap[genre].copies += b.copies || 0;
      genreMap[genre].borrowed += b.issued || 0;
    });
    const genreStats = Object.values(genreMap).sort((a, b) => b.count - a.count);

    // C. Most Borrowed Books (Top 5)
    const topBorrowedAgg = await Transaction.aggregate([
      { $group: { _id: "$book", borrowCount: { $sum: 1 } } },
      { $sort: { borrowCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "books",
          localField: "_id",
          foreignField: "_id",
          as: "bookDetails",
        },
      },
      { $unwind: "$bookDetails" },
      {
        $project: {
          _id: 1,
          title: "$bookDetails.title",
          author: "$bookDetails.author",
          borrowCount: 1,
          issued: "$bookDetails.issued",
        },
      },
    ]);

    // D. Active Loan Status Breakdown (On Time, Due Soon, Overdue)
    const activeLoans = await Transaction.find({ returnedDate: null });
    let onTimeCount = 0;
    let dueSoonCount = 0;
    let overdueCount = 0;

    activeLoans.forEach((t) => {
      const dueTime = new Date(t.dueDate).getTime();
      const nowTime = now.getTime();
      if (nowTime > dueTime) {
        overdueCount += 1;
      } else {
        const diffTime = dueTime - nowTime;
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (days <= 3) dueSoonCount += 1;
        else onTimeCount += 1;
      }
    });

    const loanBreakdown = [
      { name: "On Time", value: onTimeCount, color: "#2F6B4F" },
      { name: "Due Soon (≤3d)", value: dueSoonCount, color: "#D97706" },
      { name: "Overdue", value: overdueCount, color: "#991B1B" },
    ];

    return res.status(200).json({
      success: true,
      data: {
        borrowingActivity,
        genreStats,
        mostBorrowedBooks: topBorrowedAgg,
        loanBreakdown,
      },
    });
  } catch (err) {
    console.error("[LMS] Error in getCharts:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// 3. Recent Transactions
exports.getRecentTransactions = async (req, res) => {
  try {
    const dailyFine = parseInt(process.env.DAILY_FINE, 10) || 10;
    const now = new Date();

    const transactions = await Transaction.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("book")
      .populate("userId", "username email");

    const formatted = transactions.map((t) => {
      const item = t.toObject ? t.toObject() : { ...t };
      if (!item.returnedDate && now > new Date(item.dueDate)) {
        const diff = now.getTime() - new Date(item.dueDate).getTime();
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        item.dynamicStatus = "Overdue";
        item.dynamicFine = days * dailyFine;
      } else if (!item.returnedDate) {
        item.dynamicStatus = "Active";
        item.dynamicFine = 0;
      } else {
        item.dynamicStatus = "Returned";
        item.dynamicFine = item.fine || 0;
      }
      return item;
    });

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (err) {
    console.error("[LMS] Error in getRecentTransactions:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// 4. Members Directory with Stats
exports.getMembers = async (req, res) => {
  try {
    const { search, role } = req.query;
    let userQuery = {};

    if (role && role !== "All") {
      userQuery.role = role;
    }

    if (search && search.trim() !== "") {
      const regex = new RegExp(search.trim(), "i");
      userQuery.$or = [{ username: regex }, { email: regex }];
    }

    const users = await User.find(userQuery).select("-password").sort({ createdAt: -1 });

    // Aggregate borrow metrics per user
    const memberData = await Promise.all(
      users.map(async (u) => {
        const totalBorrowed = await Transaction.countDocuments({ userId: u._id });
        const currentlyIssued = await Transaction.countDocuments({
          userId: u._id,
          returnedDate: null,
        });
        const overdueLoans = await Transaction.countDocuments({
          userId: u._id,
          returnedDate: null,
          dueDate: { $lt: new Date() },
        });

        return {
          ...u.toObject(),
          totalBorrowed,
          currentlyIssued,
          overdueLoans,
        };
      })
    );

    return res.status(200).json({
      success: true,
      data: memberData,
    });
  } catch (err) {
    console.error("[LMS] Error in getMembers:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// 5. Permanently Delete a Borrower Member (Librarian only)
exports.deleteMember = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID format",
      });
    }

    // Verify requesting user is a valid Librarian in DB
    const requestingAdmin = await User.findById(req.user?.id);
    if (!requestingAdmin || requestingAdmin.role !== "Librarian") {
      return res.status(403).json({
        success: false,
        message: "Only authenticated administrators can delete members",
      });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // Prevent deleting currently logged-in admin
    if (String(targetUser._id) === String(requestingAdmin._id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete your own currently logged-in administrator account",
      });
    }

    // Protect admin accounts and prevent deleting the last remaining admin
    if (targetUser.role === "Librarian") {
      const librarianCount = await User.countDocuments({ role: "Librarian" });
      if (librarianCount <= 1) {
        return res.status(403).json({
          success: false,
          message: "Cannot delete the last remaining administrator account",
        });
      }
      return res.status(403).json({
        success: false,
        message: "Administrator accounts are protected and cannot be deleted",
      });
    }

    if (targetUser.role !== "Borrower") {
      return res.status(403).json({
        success: false,
        message: "Only borrower accounts can be deleted",
      });
    }

    // Preserve member's name and email from MongoDB BEFORE permanent deletion
    const memberDetails = {
      id: targetUser._id,
      username: targetUser.username,
      email: targetUser.email,
    };

    // Send goodbye email using preserved details before removing user document
    let emailSent = false;
    let emailError = null;
    try {
      await sendMemberGoodbyeEmail({
        username: memberDetails.username,
        email: memberDetails.email,
      });
      emailSent = true;
    } catch (emailErr) {
      emailError = emailErr.message || "Goodbye email delivery failed";
      console.error(
        `[LMS] Goodbye email delivery failed for ${memberDetails.email}:`,
        {
          code: emailErr.code || "UNKNOWN",
          responseCode: emailErr.responseCode || null,
          response: emailErr.response || null,
          message: emailErr.message,
        }
      );
    }

    // Restore book inventory for any active (unreturned) loans held by this member
    const activeTransactions = await Transaction.find({
      userId: memberDetails.id,
      returnedDate: null,
    });

    const bookDecrementMap = new Map();
    activeTransactions.forEach((tx) => {
      if (tx.book) {
        const key = String(tx.book);
        bookDecrementMap.set(key, (bookDecrementMap.get(key) || 0) + 1);
      }
    });

    let restoredBooksCount = 0;
    for (const [bookId, count] of bookDecrementMap.entries()) {
      const book = await Book.findById(bookId);
      if (book) {
        const updatedIssued = Math.max(0, (book.issued || 0) - count);
        book.issued = updatedIssued;
        book.availability = updatedIssued < (book.copies || 0);
        await book.save();
        restoredBooksCount += count;
      }
    }

    // Remove all linked borrowing, overdue, and fine transaction records to prevent orphans
    const deletedTxResult = await Transaction.deleteMany({
      userId: memberDetails.id,
    });

    // Permanently remove the member document from MongoDB so the email can be re-used
    await User.findByIdAndDelete(memberDetails.id);

    console.log(
      `[LMS] Member permanently deleted by ${requestingAdmin.email}: ${memberDetails.email} (${memberDetails.id}) | Goodbye email sent: ${emailSent}`
    );

    return res.status(200).json({
      success: true,
      emailSent,
      ...(emailError ? { emailError } : {}),
      message: emailSent
        ? `Member "${memberDetails.username}" has been permanently deleted and a goodbye email was sent to ${memberDetails.email}.`
        : `Member "${memberDetails.username}" has been permanently deleted, but the goodbye email could not be sent (${emailError}).`,
      data: {
        deletedUserId: memberDetails.id,
        deletedUsername: memberDetails.username,
        deletedEmail: memberDetails.email,
        restoredBooksCount,
        removedTransactionsCount: deletedTxResult?.deletedCount || 0,
      },
    });
  } catch (err) {
    console.error("[LMS] Error in deleteMember:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
