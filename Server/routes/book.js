const express = require("express");
const router = express.Router();

const {
  getAvailableBooks,
  getBorrowersOfBook,
  addBook,
  editBook,
  deleteBook,
  getBooks,
  getBookById,
  getIssuedBooks,
} = require("../controllers/Books");

const { auth, isLibrarian } = require("../middleware/auth");

// Public & Catalog routes
router.get("/getAvailableBooks", getAvailableBooks);
router.get("/getBooks", getBooks);
router.get("/details/:bookId", getBookById);

// Borrower active loans
router.get("/getIssuedBooks/get=:userId", auth, getIssuedBooks);

// Librarian routes
router.post("/addBook", auth, isLibrarian, addBook);
router.put("/edit/:bookId", auth, isLibrarian, editBook);
router.delete("/delete/:bookId", auth, isLibrarian, deleteBook);
router.get("/get=:bookId", auth, isLibrarian, getBorrowersOfBook);

module.exports = router;
