import { endpoints } from "../apis";
import { apiConnector } from "../apiConnector";
import toast from "react-hot-toast";

// Fetch books with optional search, genre filter, availability, and sort
export const getBooks = async (params = null) => {
  try {
    const response = await apiConnector(
      "GET",
      endpoints.getBooks,
      null,
      null,
      params
    );
    return response.data;
  } catch (err) {
    console.error("GET BOOKS ERROR:", err);
    return { data: [], count: 0 };
  }
};

// Fetch single book details
export const getBookDetails = async (bookId) => {
  try {
    const response = await apiConnector(
      "GET",
      `${endpoints.bookDetails}/${bookId}`,
      null,
      null,
      null
    );
    return response.data?.data;
  } catch (err) {
    console.error("GET BOOK DETAILS ERROR:", err);
    return null;
  }
};

// Fetch active loans for borrower with due dates and live fines
export const getIssuedBooks = async (userId, token) => {
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    const response = await apiConnector(
      "GET",
      `${endpoints.getIssuedBooks}/get=${userId}`,
      null,
      headers,
      null
    );
    return response.data?.data || [];
  } catch (err) {
    console.error("GET ISSUED BOOKS ERROR:", err);
    return [];
  }
};

// Borrow a book
export const borrowBook = async (bookId, userId, token) => {
  const toastId = toast.loading("Borrowing book...");
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    const data = {
      bookId,
      userId,
    };

    const response = await apiConnector(
      "POST",
      endpoints.borrowBook,
      data,
      headers,
      null
    );
    toast.dismiss(toastId);
    toast.success(response.data?.message || "Book borrowed successfully!");
    return response.data;
  } catch (err) {
    console.error("BORROW BOOK ERROR:", err);
    toast.dismiss(toastId);
    const message = err?.response?.data?.message || "Error borrowing book";
    toast.error(message);
    throw err;
  }
};

// Return a book
export const returnBook = async (bookId, userId, token, transactionId = null) => {
  const toastId = toast.loading("Returning book...");
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    const data = {
      bookId,
      userId,
      transactionId,
    };

    const response = await apiConnector(
      "POST",
      endpoints.returnBook,
      data,
      headers,
      null
    );
    toast.dismiss(toastId);
    toast.success(response.data?.message || "Book returned successfully!");
    return response.data;
  } catch (err) {
    console.error("RETURN BOOK ERROR:", err);
    toast.dismiss(toastId);
    const message = err?.response?.data?.message || "Error returning book";
    toast.error(message);
    throw err;
  }
};

// Add new book (Librarian)
export const addBook = async (data, token) => {
  const toastId = toast.loading("Adding book to library...");
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    const response = await apiConnector(
      "POST",
      endpoints.addBook,
      data,
      headers,
      null
    );
    toast.dismiss(toastId);
    toast.success("Book added successfully!");
    return response.data;
  } catch (err) {
    console.error("ADD BOOK ERROR:", err);
    toast.dismiss(toastId);
    const message = err?.response?.data?.message || "Error adding book";
    toast.error(message);
    throw err;
  }
};

// Edit existing book (Librarian)
export const editBook = async (bookId, data, token) => {
  const toastId = toast.loading("Updating book details...");
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    const response = await apiConnector(
      "PUT",
      `${endpoints.editBook}/${bookId}`,
      data,
      headers,
      null
    );
    toast.dismiss(toastId);
    toast.success("Book updated successfully!");
    return response.data;
  } catch (err) {
    console.error("EDIT BOOK ERROR:", err);
    toast.dismiss(toastId);
    const message = err?.response?.data?.message || "Error updating book";
    toast.error(message);
    throw err;
  }
};

// Delete book (Librarian)
export const deleteBook = async (bookId, token) => {
  const toastId = toast.loading("Deleting book...");
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    const response = await apiConnector(
      "DELETE",
      `${endpoints.deleteBook}/${bookId}`,
      null,
      headers,
      null
    );
    toast.dismiss(toastId);
    toast.success("Book deleted successfully");
    return response.data;
  } catch (err) {
    console.error("DELETE BOOK ERROR:", err);
    toast.dismiss(toastId);
    const message = err?.response?.data?.message || "Error deleting book";
    toast.error(message);
    throw err;
  }
};
