import { endpoints } from "../apis";
import { apiConnector } from "../apiConnector";
import toast from "react-hot-toast";

// Fetch Dashboard KPI Stats (Librarian)
export const getDashboardStats = async (token) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      endpoints.dashboardStats,
      null,
      headers,
      null
    );
    return response.data?.data;
  } catch (err) {
    console.error("GET DASHBOARD STATS ERROR:", err);
    return null;
  }
};

// Fetch Dashboard Analytics Charts (Librarian)
export const getDashboardCharts = async (token) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      endpoints.dashboardCharts,
      null,
      headers,
      null
    );
    return response.data?.data;
  } catch (err) {
    console.error("GET DASHBOARD CHARTS ERROR:", err);
    return null;
  }
};

// Fetch Recent Transactions Stream (Librarian)
export const getDashboardRecent = async (token) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      endpoints.dashboardRecent,
      null,
      headers,
      null
    );
    return response.data?.data || [];
  } catch (err) {
    console.error("GET RECENT TRANSACTIONS ERROR:", err);
    return [];
  }
};

// Fetch Members Directory (Librarian)
export const getDashboardMembers = async (token, params = null) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      endpoints.dashboardMembers,
      null,
      headers,
      params
    );
    return response.data?.data || [];
  } catch (err) {
    console.error("GET MEMBERS ERROR:", err);
    return [];
  }
};

// Fetch All Library Transactions (Librarian)
export const getAllTransactions = async (token, params = null) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      endpoints.getAllTransactions,
      null,
      headers,
      params
    );
    return response.data?.data || [];
  } catch (err) {
    console.error("GET ALL TRANSACTIONS ERROR:", err);
    return [];
  }
};

// Update Fine Status (Paid / Waived) (Librarian)
export const updateFineStatus = async (transactionId, status, token) => {
  const toastId = toast.loading(`Updating fine status to ${status}...`);
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "PUT",
      `${endpoints.updateFine}/${transactionId}`,
      { status },
      headers,
      null
    );
    toast.dismiss(toastId);
    toast.success(`Fine marked as ${status}`);
    return response.data?.data;
  } catch (err) {
    console.error("UPDATE FINE STATUS ERROR:", err);
    toast.dismiss(toastId);
    const message = err?.response?.data?.message || "Error updating fine status";
    toast.error(message);
    throw err;
  }
};

// Permanently Delete a Borrower Member (Librarian)
export const deleteDashboardMember = async (userId, token) => {
  const toastId = toast.loading("Deleting member permanently...");
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "DELETE",
      `${endpoints.deleteMember}/${userId}`,
      null,
      headers,
      null
    );
    toast.dismiss(toastId);
    if (response.data?.emailSent === false) {
      toast.error(
        response.data?.message ||
          "Member deleted, but goodbye email delivery failed.",
        { duration: 6000 }
      );
    } else {
      toast.success(
        response.data?.message ||
          "Member permanently deleted and goodbye email sent.",
        { duration: 4500 }
      );
    }
    return response.data;
  } catch (err) {
    console.error("DELETE MEMBER ERROR:", err);
    toast.dismiss(toastId);
    const message = err?.response?.data?.message || "Error deleting member";
    toast.error(message);
    throw err;
  }
};
