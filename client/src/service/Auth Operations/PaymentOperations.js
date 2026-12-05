import axios from "axios";
import { endpoints } from "../apis";
import { apiConnector } from "../apiConnector";
import toast from "react-hot-toast";

// Borrower: Fetch Fines & Payments Summary
export const getBorrowerPaymentSummary = async (token) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      endpoints.paymentSummary,
      null,
      headers,
      null
    );
    return response.data?.data || null;
  } catch (err) {
    console.error("GET PAYMENT SUMMARY ERROR:", err);
    toast.error(
      err?.response?.data?.message || "Unable to load fines and payment history"
    );
    return null;
  }
};

// Borrower: Fetch Checkout Details for a Single Fine
export const getFineCheckoutDetails = async (fineId, token) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      `${endpoints.paymentFineDetails}/${fineId}`,
      null,
      headers,
      null
    );
    return { success: true, data: response.data?.data };
  } catch (err) {
    console.error("GET CHECKOUT DETAILS ERROR:", err);
    return {
      success: false,
      status: err?.response?.status,
      message: err?.response?.data?.message || "Unable to load fine checkout details",
    };
  }
};

// Borrower: Process Demo Payment on Backend
export const processDemoPayment = async (
  { fineId, paymentMethod, simulateOutcome },
  token
) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "POST",
      endpoints.processPayment,
      { fineId, paymentMethod, simulateOutcome },
      headers,
      null
    );

    const payload = response.data;
    if (payload?.paymentStatus === "Success") {
      if (payload?.emailSent === false) {
        toast.error(
          payload?.message ||
            "Demo payment succeeded, but confirmation email delivery failed.",
          { duration: 5000 }
        );
      } else {
        toast.success(payload?.message || "Demo payment completed successfully!");
      }
    } else {
      toast.error(
        payload?.message || "Demo payment failed. Your fine remains pending."
      );
    }

    return payload;
  } catch (err) {
    console.error("PROCESS DEMO PAYMENT ERROR:", err);
    const message =
      err?.response?.data?.message || "Unable to process demo payment";
    toast.error(message);
    return {
      success: false,
      status: err?.response?.status,
      message,
    };
  }
};

// Shared: Fetch Payment Record by Transaction ID
export const getPaymentByTransactionId = async (transactionId, token) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      `${endpoints.paymentDetails}/${transactionId}`,
      null,
      headers,
      null
    );
    return { success: true, data: response.data?.data };
  } catch (err) {
    console.error("GET PAYMENT DETAILS ERROR:", err);
    return {
      success: false,
      status: err?.response?.status,
      message: err?.response?.data?.message || "Unable to load payment details",
    };
  }
};

// Shared: Download PDF Receipt
export const downloadPaymentReceipt = async (transactionId, token) => {
  const toastId = toast.loading("Generating PDF receipt...");
  try {
    const response = await axios.get(
      `${endpoints.paymentReceipt}/${transactionId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      }
    );

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `LIBRARIA-Receipt-${transactionId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    toast.dismiss(toastId);
    toast.success("PDF receipt downloaded");
    return true;
  } catch (err) {
    console.error("DOWNLOAD RECEIPT ERROR:", err);
    toast.dismiss(toastId);
    toast.error("Unable to download PDF receipt");
    return false;
  }
};

// Admin: Fetch All Payment Records & Stats (Read-only)
export const getAdminPayments = async (token, params = null) => {
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const response = await apiConnector(
      "GET",
      endpoints.adminPayments,
      null,
      headers,
      params
    );
    return response.data;
  } catch (err) {
    console.error("GET ADMIN PAYMENTS ERROR:", err);
    toast.error(err?.response?.data?.message || "Unable to load payment records");
    return null;
  }
};
