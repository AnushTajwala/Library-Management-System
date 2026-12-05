import { endpoints } from "../apis";
import { apiConnector } from "../apiConnector";
import { setUser, setToken } from "../../slices/userSlice";
import toast from "react-hot-toast";

export function login(data, navigate) {
  return async (dispatch) => {
    const toastId = toast.loading("Authenticating...");
    try {
      const response = await apiConnector(
        "POST",
        endpoints.login,
        data,
        null,
        null
      );

      if (response?.data?.success) {
        dispatch(setUser(response.data.user));
        dispatch(setToken(response.data.token));
        toast.dismiss(toastId);
        toast.success(`Welcome back, ${response.data.user.username}!`);

        // Redirect based on role
        if (response.data.user.role === "Librarian") {
          navigate("/admin/dashboard");
        } else {
          navigate("/books");
        }
      }
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      toast.dismiss(toastId);
      const message = err?.response?.data?.message || "Invalid email or password";
      toast.error(message);
    }
  };
}

export function signUp(data, navigate) {
  return async () => {
    const toastId = toast.loading("Creating your account...");
    try {
      const response = await apiConnector(
        "POST",
        endpoints.signup,
        data,
        null,
        null
      );
      if (response?.data?.success) {
        toast.dismiss(toastId);
        if (response.data.emailSent === false) {
          toast.error(
            response.data.message ||
              "Account created, but confirmation email delivery failed.",
            { duration: 6000 }
          );
        } else {
          toast.success(
            response.data.message || "Account created successfully! Please sign in.",
            { duration: 4500 }
          );
        }
        navigate("/login");
        return { success: true, data: response.data };
      }
      toast.dismiss(toastId);
      const fallbackMsg = response?.data?.message || "Unable to complete registration.";
      toast.error(fallbackMsg);
      return { success: false, message: fallbackMsg };
    } catch (err) {
      console.error("SIGNUP ERROR:", err);
      toast.dismiss(toastId);
      const status = err?.response?.status;
      const message =
        err?.response?.data?.message || "Error signing up. Please try again.";
      const errors = err?.response?.data?.errors || {};
      toast.error(message);
      return { success: false, status, message, errors };
    }
  };
}

export async function sendForgotPasswordOtp(email) {
  const toastId = toast.loading("Sending 6-digit verification OTP...");
  try {
    const response = await apiConnector(
      "POST",
      endpoints.sendForgotPasswordOtp,
      { email },
      null,
      null
    );
    toast.dismiss(toastId);
    const message =
      response?.data?.message ||
      "If an account with that email address exists, a 6-digit verification OTP has been sent. Please check your email.";
    toast.success(message, { duration: 5000 });
    return {
      success: true,
      message,
      expiresInSeconds: response?.data?.expiresInSeconds || 300,
    };
  } catch (err) {
    console.error("SEND OTP ERROR:", err);
    toast.dismiss(toastId);
    const status = err?.response?.status;
    const message =
      err?.response?.data?.message ||
      "Unable to send verification OTP. Please try again.";
    const errors = err?.response?.data?.errors || {};
    toast.error(message);
    return { success: false, status, message, errors };
  }
}

export async function verifyForgotPasswordOtp({ email, otp }) {
  const toastId = toast.loading("Verifying OTP...");
  try {
    const response = await apiConnector(
      "POST",
      endpoints.verifyForgotPasswordOtp,
      { email, otp },
      null,
      null
    );
    toast.dismiss(toastId);
    const message =
      response?.data?.message || "OTP verified! Please choose your new password.";
    toast.success(message, { duration: 4000 });
    return {
      success: true,
      message,
      verificationToken: response?.data?.verificationToken,
    };
  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    toast.dismiss(toastId);
    const status = err?.response?.status;
    const message =
      err?.response?.data?.message || "Invalid or expired OTP. Please try again.";
    const errors = err?.response?.data?.errors || {};
    toast.error(message);
    return { success: false, status, message, errors };
  }
}

export async function changePasswordWithOtp({
  email,
  verificationToken,
  password,
  confirmPassword,
}) {
  const toastId = toast.loading("Updating your password...");
  try {
    const response = await apiConnector(
      "POST",
      endpoints.changePasswordWithOtp,
      { email, verificationToken, password, confirmPassword },
      null,
      null
    );
    toast.dismiss(toastId);
    const message =
      response?.data?.message ||
      "Your password has been changed successfully.";
    if (response?.data?.emailSent === false) {
      toast.error(message, { duration: 6000 });
    } else {
      toast.success(message, { duration: 5000 });
    }
    return { success: true, message, emailSent: response?.data?.emailSent };
  } catch (err) {
    console.error("CHANGE PASSWORD ERROR:", err);
    toast.dismiss(toastId);
    const status = err?.response?.status;
    const message =
      err?.response?.data?.message ||
      "Unable to update password. Please verify your OTP again.";
    const errors = err?.response?.data?.errors || {};
    toast.error(message);
    return { success: false, status, message, errors };
  }
}
