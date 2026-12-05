const baseURL = `${import.meta.env.VITE_BASE_URL || "https://library-management-system-dj0m.onrender.com"}/api/v1`;

// const baseURL = `${import.meta.env.VITE_BASE_URL || "http://localhost:5000"}/api/v1`;

export const endpoints = {
  // Auth
  login: `${baseURL}/auth/login`,
  signup: `${baseURL}/auth/signup`,
  sendForgotPasswordOtp: `${baseURL}/auth/forgot-password/send-otp`,
  verifyForgotPasswordOtp: `${baseURL}/auth/forgot-password/verify-otp`,
  changePasswordWithOtp: `${baseURL}/auth/forgot-password/reset`,

  // Books
  getBooks: `${baseURL}/book/getBooks`,
  getAvailableBooks: `${baseURL}/book/getAvailableBooks`,
  bookDetails: `${baseURL}/book/details`,
  addBook: `${baseURL}/book/addBook`,
  editBook: `${baseURL}/book/edit`,
  deleteBook: `${baseURL}/book/delete`,
  getIssuedBooks: `${baseURL}/book/getIssuedBooks`,

  // Transactions
  borrowBook: `${baseURL}/transaction/borrow`,
  returnBook: `${baseURL}/transaction/return`,
  getTransactions: `${baseURL}/transaction/getTransactions`,
  getAllTransactions: `${baseURL}/transaction/all`,
  updateFine: `${baseURL}/transaction/fine`,

  // Dashboard & Admin
  dashboardStats: `${baseURL}/dashboard/stats`,
  dashboardCharts: `${baseURL}/dashboard/charts`,
  dashboardRecent: `${baseURL}/dashboard/recent-transactions`,
  dashboardMembers: `${baseURL}/dashboard/members`,
  deleteMember: `${baseURL}/dashboard/members`,

  // Demo Payments & Fines
  paymentSummary: `${baseURL}/payment/my-summary`,
  paymentFineDetails: `${baseURL}/payment/fine`,
  processPayment: `${baseURL}/payment/process`,
  paymentDetails: `${baseURL}/payment`,
  paymentReceipt: `${baseURL}/payment/receipt`,
  adminPayments: `${baseURL}/payment/admin/all`,
};
