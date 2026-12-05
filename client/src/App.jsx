import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";

// Redux
import userSlice from "./slices/userSlice";

// Layouts
import RouterComp from "./components/RouterComp";
import AdminLayout from "./components/admin/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// ─── Public / Borrower Pages ───────────────────────────────────────
import Home from "./components/Home";
import BookCatalogPage from "./components/BookCatalogPage";
import MyBooks from "./components/MyBooks";
import Profile from "./components/Profile";
import BorrowerPaymentsPage from "./components/payments/BorrowerPaymentsPage";
import PaymentCheckout from "./components/payments/PaymentCheckout";
import PaymentResult from "./components/payments/PaymentResult";
import Login from "./components/authComp/Login";
import SignUp from "./components/authComp/SignUp";
import ForgotPassword from "./components/authComp/ForgotPassword";

// ─── Admin / Librarian Pages ───────────────────────────────────────
import AdminDashboard from "./components/admin/AdminDashboard";
import AllBooks from "./components/AdminComp/AllBooks";
import AddBooks from "./components/AdminComp/AddBooks";
import AdminMembers from "./components/admin/AdminMembers";
import AdminTransactions from "./components/admin/AdminTransactions";
import AdminFinesPayments from "./components/admin/AdminFinesPayments";

// ─── Redux Store ───────────────────────────────────────────────────
// Note: userSlice already rehydrates from localStorage on init,
// so auth state persists across page refreshes automatically.
const store = configureStore({
  reducer: {
    user: userSlice,
  },
});

// ─── Router ────────────────────────────────────────────────────────
const appRouter = createBrowserRouter([
  // ── Public Layout (Navbar + Footer) ──
  {
    path: "/",
    element: <RouterComp />,
    children: [
      // Home (public)
      { index: true, element: <Home /> },

      // Auth pages (redirect if already logged in handled by Login/SignUp components)
      { path: "login", element: <Login /> },
      { path: "signup", element: <SignUp /> },
      { path: "forgot-password", element: <ForgotPassword /> },

      // Borrower-protected pages
      {
        path: "books",
        element: (
          <ProtectedRoute allowedRole="Borrower">
            <BookCatalogPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "my-books",
        element: (
          <ProtectedRoute allowedRole="Borrower">
            <MyBooks />
          </ProtectedRoute>
        ),
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute allowedRole="Borrower">
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: "fines-payments",
        element: (
          <ProtectedRoute allowedRole="Borrower">
            <BorrowerPaymentsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "payment/checkout/:fineId",
        element: (
          <ProtectedRoute allowedRole="Borrower">
            <PaymentCheckout />
          </ProtectedRoute>
        ),
      },
      {
        path: "payment/status/:transactionId",
        element: (
          <ProtectedRoute allowedRole="Borrower">
            <PaymentResult />
          </ProtectedRoute>
        ),
      },

      // Legacy routes (kept for backward compatibility)
      {
        path: "addBook",
        element: (
          <ProtectedRoute allowedRole="Librarian">
            <AddBooks />
          </ProtectedRoute>
        ),
      },
      {
        path: "allBooks",
        element: (
          <ProtectedRoute allowedRole="Librarian">
            <AllBooks />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // ── Admin Layout (Dark Sidebar, no public Footer) ──
  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRole="Librarian">
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      // Default /admin → redirect to dashboard
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: "dashboard", element: <AdminDashboard /> },
      { path: "books", element: <AllBooks /> },
      { path: "add-book", element: <AddBooks /> },
      { path: "members", element: <AdminMembers /> },
      { path: "transactions", element: <AdminTransactions /> },
      // Placeholder routes (coming soon pages)
      { path: "overdue", element: <AdminTransactions /> },   // reuse transactions filtered
      { path: "fines", element: <AdminFinesPayments /> },
    ],
  },

  // ── Catch-all 404 → Home ──
  { path: "*", element: <Navigate to="/" replace /> },
]);

// ─── App Root ──────────────────────────────────────────────────────
function App() {
  return (
    <Provider store={store}>
      <RouterProvider router={appRouter} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: "#FFFDF9",
            color: "#172033",
            border: "1px solid #EFE9DC",
            borderRadius: "0.75rem",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: "600",
            fontSize: "13px",
            boxShadow: "0 10px 25px -5px rgba(23, 32, 51, 0.12)",
          },
          success: {
            iconTheme: { primary: "#2F6B4F", secondary: "#FFFDF9" },
          },
          error: {
            iconTheme: { primary: "#991B1B", secondary: "#FFFDF9" },
          },
        }}
      />
    </Provider>
  );
}

export default App;
