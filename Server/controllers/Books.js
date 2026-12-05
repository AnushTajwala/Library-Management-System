const Book = require("../models/Books");
const Transaction = require("../models/Transactions");
const uploadFileToCloudinary = require("../utils/uploadOnCloud");

// Helper to compute dynamic fine and overdue status for any loan
const formatActiveLoanData = (transactionDoc, dailyFine) => {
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

// Get books with search, filter, and sorting
exports.getBooks = async (req, res) => {
  try {
    const { q, genre, availability, sort } = req.query;
    let query = {};

    if (q && q.trim() !== "") {
      const regex = new RegExp(q.trim(), "i");
      query.$or = [{ title: regex }, { author: regex }, { isbn: regex }, { genre: regex }];
    }

    if (genre && genre !== "All") {
      query.genre = new RegExp(`^${genre.trim()}$`, "i");
    }

    if (availability === "true" || availability === true) {
      query.availability = true;
    } else if (availability === "false" || availability === false) {
      query.availability = false;
    }

    let sortOption = { createdAt: -1 };
    if (sort === "title_asc") sortOption = { title: 1 };
    else if (sort === "title_desc") sortOption = { title: -1 };
    else if (sort === "author_asc") sortOption = { author: 1 };
    else if (sort === "available") sortOption = { availability: -1, copies: -1 };
    else if (sort === "newest") sortOption = { createdAt: -1 };

    const books = await Book.find(query).sort(sortOption);

    return res.status(200).json({
      success: true,
      message: "Books fetched successfully",
      data: books,
      count: books.length,
    });
  } catch (err) {
    console.error("[LMS] Error in getBooks:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.getAvailableBooks = async (req, res) => {
  try {
    const books = await Book.find({ availability: true });
    res.status(200).json({
      success: true,
      message: "List of available books",
      data: books,
    });
  } catch (err) {
    console.error("[LMS] Error in getAvailableBooks:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const { bookId } = req.params;
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    const activeBorrowers = await Transaction.find({
      book: bookId,
      returnedDate: null,
    }).populate("userId", "username email");

    return res.status(200).json({
      success: true,
      data: {
        ...book.toObject(),
        activeBorrowers,
      },
    });
  } catch (err) {
    console.error("[LMS] Error in getBookById:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.getBorrowersOfBook = async (req, res) => {
  try {
    const { bookId } = req.params;
    const book = await Transaction.find({ book: bookId }).populate("userId", "username email");
    res.status(200).json({
      success: true,
      message: "List of borrowers of the book",
      data: book,
    });
  } catch (err) {
    console.error("[LMS] Error in getBorrowersOfBook:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.addBook = async (req, res) => {
  try {
    const { title, author, genre, isbn, description, copies } = req.body;
    const bookImage = req.files?.bookImage;

    if (!title || !author || !copies || !genre || !isbn) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required details (Title, Author, Genre, ISBN, Copies)",
      });
    }

    const numCopies = parseInt(copies, 10);
    if (isNaN(numCopies) || numCopies <= 0) {
      return res.status(400).json({
        success: false,
        message: "Total copies must be a positive number",
      });
    }

    // Check if book already exists
    const bookExists = await Book.findOne({ isbn: isbn.trim() });
    if (bookExists) {
      return res.status(400).json({
        success: false,
        message: `Book with ISBN ${isbn} already exists`,
      });
    }

    let bookImageURL = null;
    if (bookImage) {
      try {
        const uploadRes = await uploadFileToCloudinary(
          bookImage,
          process.env.CLOUDINARY_FOLDER_NAME
        );
        if (uploadRes && uploadRes.secure_url) {
          bookImageURL = uploadRes.secure_url;
        }
      } catch (uploadErr) {
        console.warn("[LMS] Cloudinary upload notice:", uploadErr.message);
      }
    }

    if (!bookImageURL) {
      bookImageURL = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600";
    }

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim(),
      isbn: isbn.trim(),
      description: description ? description.trim() : "",
      copies: numCopies,
      issued: 0,
      availability: true,
      bookImage: bookImageURL,
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully",
      data: book,
    });
  } catch (err) {
    console.error("[LMS] Error in addBook:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.editBook = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { title, author, genre, isbn, description, copies } = req.body;
    const bookImage = req.files?.bookImage;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    const numCopies = copies !== undefined ? parseInt(copies, 10) : book.copies;
    if (isNaN(numCopies) || numCopies < book.issued) {
      return res.status(400).json({
        success: false,
        message: `Total copies (${numCopies}) cannot be less than currently borrowed copies (${book.issued})`,
      });
    }

    // Check unique ISBN conflict with other books
    if (isbn && isbn.trim() !== book.isbn) {
      const isbnConflict = await Book.findOne({ isbn: isbn.trim(), _id: { $ne: bookId } });
      if (isbnConflict) {
        return res.status(400).json({
          success: false,
          message: `Another book already uses ISBN ${isbn}`,
        });
      }
      book.isbn = isbn.trim();
    }

    if (title) book.title = title.trim();
    if (author) book.author = author.trim();
    if (genre) book.genre = genre.trim();
    if (description !== undefined) book.description = description.trim();
    book.copies = numCopies;
    book.availability = book.issued < numCopies;

    if (bookImage) {
      try {
        const uploadRes = await uploadFileToCloudinary(
          bookImage,
          process.env.CLOUDINARY_FOLDER_NAME
        );
        if (uploadRes && uploadRes.secure_url) {
          book.bookImage = uploadRes.secure_url;
        }
      } catch (uploadErr) {
        console.warn("[LMS] Cloudinary upload notice:", uploadErr.message);
      }
    }

    await book.save();

    return res.status(200).json({
      success: true,
      message: "Book updated successfully",
      data: book,
    });
  } catch (err) {
    console.error("[LMS] Error in editBook:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const { bookId } = req.params;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    if (book.issued > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete book while ${book.issued} copies are currently borrowed`,
      });
    }

    // Check if there are any active transactions
    const activeLoan = await Transaction.findOne({ book: bookId, returnedDate: null });
    if (activeLoan) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete book with active loan records",
      });
    }

    await Book.findByIdAndDelete(bookId);

    return res.status(200).json({
      success: true,
      message: "Book deleted successfully",
    });
  } catch (err) {
    console.error("[LMS] Error in deleteBook:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.getIssuedBooks = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Please provide user ID",
      });
    }

    const dailyFine = parseInt(process.env.DAILY_FINE, 10) || 10;
    const loans = await Transaction.find({ userId, returnedDate: null })
      .sort({ createdAt: -1 })
      .populate("book");

    const formatted = loans.map((loan) => formatActiveLoanData(loan, dailyFine));

    return res.status(200).json({
      success: true,
      message: "List of issued books",
      data: formatted,
    });
  } catch (err) {
    console.error("[LMS] Error in getIssuedBooks:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
