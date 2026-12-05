import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Mail,
  Send,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  Eye,
  EyeOff,
  Clock,
  RefreshCw,
} from "lucide-react";
import {
  sendForgotPasswordOtp,
  verifyForgotPasswordOtp,
  changePasswordWithOtp,
} from "../../service/Auth Operations/authOpeation";

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const OTP_PATTERN = /^\d{6}$/;

const formatTimer = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const ForgotPassword = () => {
  const navigate = useNavigate();

  // Steps: "email" -> "otp" -> "password" -> "done"
  const [step, setStep] = useState("email");
  const [targetEmail, setTargetEmail] = useState("");
  const [otpSentNotice, setOtpSentNotice] = useState("");
  const [verificationToken, setVerificationToken] = useState("");

  // Countdown timers (seconds)
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Password visibility & loading states
  const [passwordShown, setPasswordShown] = useState(false);
  const [confirmPasswordShown, setConfirmPasswordShown] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Form 1: Email
  const emailForm = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: { email: "" },
  });

  // Form 2: OTP
  const otpForm = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: { otp: "" },
  });

  // Form 3: New Password
  const passwordForm = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const watchedPassword = passwordForm.watch("password");

  useEffect(() => {
    if (passwordForm.getValues("confirmPassword")) {
      passwordForm.trigger("confirmPassword");
    }
  }, [watchedPassword, passwordForm]);

  // Countdown timer effect for 5-minute OTP expiry & resend cooldown
  useEffect(() => {
    if (step !== "otp") return undefined;
    if (otpSecondsLeft <= 0 && resendCooldown <= 0) return undefined;

    const timer = setInterval(() => {
      setOtpSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [step, otpSecondsLeft, resendCooldown]);

  const handleSendOtp = async (data) => {
    setIsSendingOtp(true);
    try {
      const normalizedEmail = data.email.trim().toLowerCase();
      const result = await sendForgotPasswordOtp(normalizedEmail);
      if (result?.success) {
        setTargetEmail(normalizedEmail);
        setOtpSentNotice(result.message);
        setOtpSecondsLeft(result.expiresInSeconds || 300);
        setResendCooldown(30);
        otpForm.reset({ otp: "" });
        setStep("otp");
      } else if (result?.errors?.email) {
        emailForm.setError("email", {
          type: "server",
          message: result.errors.email,
        });
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    if (!targetEmail || isSendingOtp || resendCooldown > 0) return;
    setIsSendingOtp(true);
    try {
      const result = await sendForgotPasswordOtp(targetEmail);
      if (result?.success) {
        setOtpSentNotice(result.message);
        setOtpSecondsLeft(result.expiresInSeconds || 300);
        setResendCooldown(30);
        otpForm.reset({ otp: "" });
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (data) => {
    setIsVerifyingOtp(true);
    try {
      const result = await verifyForgotPasswordOtp({
        email: targetEmail,
        otp: data.otp.trim(),
      });

      if (result?.success && result?.verificationToken) {
        setVerificationToken(result.verificationToken);
        passwordForm.reset({ password: "", confirmPassword: "" });
        setStep("password");
      } else if (result?.errors?.otp) {
        otpForm.setError("otp", { type: "server", message: result.errors.otp });
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleChangePassword = async (data) => {
    setIsChangingPassword(true);
    try {
      const result = await changePasswordWithOtp({
        email: targetEmail,
        verificationToken,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });

      if (result?.success) {
        setStep("done");
        setTimeout(() => {
          navigate("/login");
        }, 1800);
      } else {
        const fieldErrors = result?.errors || {};
        if (fieldErrors.password) {
          passwordForm.setError("password", {
            type: "server",
            message: fieldErrors.password,
          });
        }
        if (fieldErrors.confirmPassword) {
          passwordForm.setError("confirmPassword", {
            type: "server",
            message: fieldErrors.confirmPassword,
          });
        }
        if (result?.status === 403) {
          // Verification expired — return to email step cleanly
          setVerificationToken("");
          setStep("email");
        }
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  const stepIndex = step === "email" ? 1 : step === "otp" ? 2 : 3;

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#F8F5EE]">
      <div className="max-w-4xl w-full bg-[#FFFDF9] border border-[#EFE9DC] rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Side: Atmospheric Library Visual */}
        <div className="relative bg-[#172033] text-[#FFFDF9] p-8 md:p-10 flex flex-col justify-between overflow-hidden hidden md:flex">
          <div
            className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30 filter contrast-125"
            style={{
              backgroundImage:
                'url("https://images.unsplash.com/photo-1507842229451-7f01be8374d6?auto=format&fit=crop&q=80&w=1000")',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#172033] via-[#172033]/80 to-transparent" />

          {/* Brand Header */}
          <div className="relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#C9A227] flex items-center justify-center text-[#172033] shadow-md">
                <BookOpen className="w-5 h-5 stroke-[2.4]" />
              </div>
              <span className="font-serif font-black text-xl text-[#FFFDF9] tracking-tight">
                LIBRARIA
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-[#C9A227] mt-1">
              Account Security &amp; OTP Recovery
            </p>
          </div>

          {/* Quote */}
          <div className="relative z-10 space-y-3">
            <blockquote className="font-serif italic text-lg text-[#FAF7F0] leading-snug">
              &ldquo;The only thing that you absolutely have to know, is the location of the library.&rdquo;
            </blockquote>
            <p className="text-xs uppercase tracking-wider text-[#C9A227] font-bold">
              — Albert Einstein
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-2 text-xs text-[#9BB5D7]">
            <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
            <span>5-Minute Single-Use 6-Digit Email OTP Verification</span>
          </div>
        </div>

        {/* Right Side: 3-Step OTP Password Recovery */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          {/* Progress Indicator */}
          <div className="flex items-center gap-2 mb-5">
            {[
              { id: 1, label: "Email" },
              { id: 2, label: "Verify OTP" },
              { id: 3, label: "New Password" },
            ].map((item, idx) => {
              const isCompleted = stepIndex > item.id || step === "done";
              const isCurrent = stepIndex === item.id && step !== "done";
              return (
                <div key={item.id} className="flex items-center gap-2 flex-1 last:flex-none">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center transition-colors ${
                        isCompleted
                          ? "bg-[#2F6B4F] text-[#FFFDF9]"
                          : isCurrent
                          ? "bg-[#172033] text-[#C9A227] ring-2 ring-[#C9A227]/40"
                          : "bg-[#EFE9DC] text-[#64748B]"
                      }`}
                    >
                      {item.id}
                    </span>
                    <span
                      className={`text-[11px] font-bold whitespace-nowrap ${
                        isCurrent || isCompleted ? "text-[#172033]" : "text-[#94A3B8]"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  {idx < 2 && <div className="h-[1px] bg-[#E5DEC9] flex-1" />}
                </div>
              );
            })}
          </div>

          {/* Step 1: Enter Email */}
          {step === "email" && (
            <>
              <div className="mb-6">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
                  <KeyRound className="w-3.5 h-3.5" />
                  Password Recovery
                </div>
                <h2 className="font-serif font-black text-3xl text-[#172033] tracking-tight">
                  Forgot Your Password?
                </h2>
                <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">
                  Enter your registered email address and we&apos;ll send a 6-digit verification OTP to your inbox.
                </p>
              </div>

              <form
                onSubmit={emailForm.handleSubmit(handleSendOtp)}
                noValidate
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="forgot-email"
                      type="email"
                      disabled={isSendingOtp}
                      aria-invalid={Boolean(emailForm.formState.errors.email)}
                      placeholder="name@example.com"
                      {...emailForm.register("email", {
                        required: "Email address is required.",
                        validate: (value) =>
                          EMAIL_PATTERN.test(value.trim()) ||
                          "Please enter a valid email address.",
                      })}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-[#FAF7F0] text-sm text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 transition-all disabled:opacity-60 ${
                        emailForm.formState.errors.email
                          ? "border-[#991B1B] focus:ring-[#991B1B]/25 focus:border-[#991B1B]"
                          : "border-[#E5DEC9] focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                      }`}
                    />
                  </div>
                  {emailForm.formState.errors.email && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{emailForm.formState.errors.email.message}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#C9A227]" />
                      <span>Send OTP</span>
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          {/* Step 2: Verify 6-Digit OTP */}
          {step === "otp" && (
            <>
              <div className="mb-5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Email Verification
                </div>
                <h2 className="font-serif font-black text-3xl text-[#172033] tracking-tight">
                  Verify Your OTP
                </h2>
                <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                  {otpSentNotice || "Please check your email for the 6-digit verification code."}{" "}
                  (<strong className="text-[#172033]">{targetEmail}</strong>)
                </p>
              </div>

              {/* Countdown Banner */}
              <div
                className={`mb-4 px-4 py-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                  otpSecondsLeft > 0
                    ? "bg-[#FCF9EE] border-[#EFE0AA] text-[#8C6618]"
                    : "bg-[#FDF2F4] border-[#F2ADB7] text-[#991B1B]"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {otpSecondsLeft > 0 ? "OTP expires in" : "OTP expired"}
                </span>
                <span className="font-mono font-bold text-sm">
                  {formatTimer(otpSecondsLeft)}
                </span>
              </div>

              <form
                onSubmit={otpForm.handleSubmit(handleVerifyOtp)}
                noValidate
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="forgot-otp"
                    className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1.5"
                  >
                    Enter 6-Digit OTP
                  </label>
                  <input
                    id="forgot-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    disabled={isVerifyingOtp}
                    aria-invalid={Boolean(otpForm.formState.errors.otp)}
                    placeholder="••••••"
                    {...otpForm.register("otp", {
                      required: "Please enter the 6-digit OTP.",
                      validate: (value) =>
                        OTP_PATTERN.test(value.trim()) ||
                        "OTP must be a valid 6-digit number.",
                    })}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 6);
                      otpForm.setValue("otp", digitsOnly, { shouldValidate: true });
                    }}
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FAF7F0] text-center font-mono text-xl font-bold tracking-[0.5em] text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 transition-all disabled:opacity-60 ${
                      otpForm.formState.errors.otp
                        ? "border-[#991B1B] focus:ring-[#991B1B]/25 focus:border-[#991B1B]"
                        : "border-[#E5DEC9] focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                    }`}
                  />
                  {otpForm.formState.errors.otp && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{otpForm.formState.errors.otp.message}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isVerifyingOtp || otpSecondsLeft === 0}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isVerifyingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying OTP...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
                      <span>Verify OTP</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setStep("email")}
                  className="text-[#64748B] hover:text-[#172033] font-semibold hover:underline"
                >
                  Change email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isSendingOtp || resendCooldown > 0}
                  className="inline-flex items-center gap-1.5 font-bold text-[#6E2638] hover:text-[#172033] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isSendingOtp ? "animate-spin" : ""}`}
                  />
                  {resendCooldown > 0
                    ? `Resend OTP (${resendCooldown}s)`
                    : "Resend OTP"}
                </button>
              </div>
            </>
          )}

          {/* Step 3: Change Password Directly on Website */}
          {step === "password" && (
            <>
              <div className="mb-6">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2F6B4F] mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  OTP Verified
                </div>
                <h2 className="font-serif font-black text-3xl text-[#172033] tracking-tight">
                  Set New Password
                </h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Create a new password (minimum 8 characters) for{" "}
                  <strong className="text-[#172033]">{targetEmail}</strong>.
                </p>
              </div>

              <form
                onSubmit={passwordForm.handleSubmit(handleChangePassword)}
                noValidate
                className="space-y-4"
              >
                {/* New Password */}
                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1.5"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={passwordShown ? "text" : "password"}
                      disabled={isChangingPassword}
                      aria-invalid={Boolean(passwordForm.formState.errors.password)}
                      placeholder="••••••••"
                      {...passwordForm.register("password", {
                        required: "New password is required.",
                        minLength: {
                          value: 8,
                          message: "Password must be at least 8 characters.",
                        },
                      })}
                      className={`w-full px-4 py-3 rounded-xl border bg-[#FAF7F0] text-sm text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 transition-all pr-11 disabled:opacity-60 ${
                        passwordForm.formState.errors.password
                          ? "border-[#991B1B] focus:ring-[#991B1B]/25 focus:border-[#991B1B]"
                          : "border-[#E5DEC9] focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                      }`}
                    />
                    <button
                      type="button"
                      aria-label={passwordShown ? "Hide password" : "Show password"}
                      onClick={() => setPasswordShown(!passwordShown)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033] transition-colors"
                    >
                      {passwordShown ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {passwordForm.formState.errors.password && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{passwordForm.formState.errors.password.message}</span>
                    </p>
                  )}
                </div>

                {/* Confirm New Password */}
                <div>
                  <label
                    htmlFor="confirm-new-password"
                    className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1.5"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirm-new-password"
                      type={confirmPasswordShown ? "text" : "password"}
                      disabled={isChangingPassword}
                      aria-invalid={Boolean(
                        passwordForm.formState.errors.confirmPassword
                      )}
                      placeholder="••••••••"
                      {...passwordForm.register("confirmPassword", {
                        required: "Please confirm your new password.",
                        validate: (value) =>
                          value === passwordForm.getValues("password") ||
                          "Passwords do not match.",
                      })}
                      className={`w-full px-4 py-3 rounded-xl border bg-[#FAF7F0] text-sm text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 transition-all pr-11 disabled:opacity-60 ${
                        passwordForm.formState.errors.confirmPassword
                          ? "border-[#991B1B] focus:ring-[#991B1B]/25 focus:border-[#991B1B]"
                          : "border-[#E5DEC9] focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                      }`}
                    />
                    <button
                      type="button"
                      aria-label={
                        confirmPasswordShown
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      onClick={() => setConfirmPasswordShown(!confirmPasswordShown)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033] transition-colors"
                    >
                      {confirmPasswordShown ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {passwordForm.formState.errors.confirmPassword && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {passwordForm.formState.errors.confirmPassword.message}
                      </span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Changing Password...</span>
                    </>
                  ) : (
                    <>
                      <LockKeyhole className="w-4 h-4 text-[#C9A227]" />
                      <span>Change Password</span>
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          {/* Step 4: Completed */}
          {step === "done" && (
            <div className="rounded-2xl bg-[#F1F8F4] border border-[#DEEFE4] p-6 space-y-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#2F6B4F] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#172033]">
                    Password Changed Successfully
                  </h3>
                  <p className="text-xs text-[#334155] mt-1 leading-relaxed">
                    Your password has been updated and a confirmation email has been sent to{" "}
                    <strong>{targetEmail}</strong>. Redirecting to Sign In...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Back to Login */}
          <div className="mt-8 pt-5 border-t border-[#EFE9DC] text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E2638] hover:text-[#172033] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
