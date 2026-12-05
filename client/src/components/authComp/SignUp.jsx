import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Eye,
  EyeOff,
  BookOpen,
  UserPlus,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { signUp } from "../../service/Auth Operations/authOpeation";

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const SignUp = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    watch,
    getValues,
    trigger,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const [passwordShown, setPasswordShown] = useState(false);
  const [confirmPasswordShown, setConfirmPasswordShown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const watchedPassword = watch("password");

  useEffect(() => {
    if (getValues("confirmPassword")) {
      trigger("confirmPassword");
    }
  }, [watchedPassword, getValues, trigger]);

  const handleFormSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = {
        username: data.username.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        confirmPassword: data.confirmPassword,
      };

      const result = await dispatch(signUp(payload, navigate));

      if (result?.success) {
        reset();
      } else {
        const serverErrors = result?.errors || {};
        Object.entries(serverErrors).forEach(([field, message]) => {
          if (
            ["username", "email", "password", "confirmPassword"].includes(field) &&
            message
          ) {
            setError(field, { type: "server", message });
          }
        });

        if (result?.status === 409 && !serverErrors.email) {
          setError("email", {
            type: "server",
            message: result.message || "This email address is already registered.",
          });
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInputClassName = (hasError, extraPadding = "") =>
    `w-full px-4 py-2.5 rounded-xl border bg-[#FAF7F0] text-sm text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 transition-all disabled:opacity-60 ${
      hasError
        ? "border-[#991B1B] focus:ring-[#991B1B]/25 focus:border-[#991B1B]"
        : "border-[#E5DEC9] focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
    } ${extraPadding}`.trim();

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#F8F5EE]">
      <div className="max-w-4xl w-full bg-[#FFFDF9] border border-[#EFE9DC] rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Side: Literary Atmosphere */}
        <div className="relative bg-[#172033] text-[#FFFDF9] p-8 md:p-10 flex flex-col justify-between overflow-hidden hidden md:flex">
          <div
            className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30 filter contrast-125"
            style={{
              backgroundImage:
                'url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=1000")',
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
              Reader Membership
            </p>
          </div>

          {/* Quote */}
          <div className="relative z-10 space-y-3">
            <blockquote className="font-serif italic text-lg text-[#FAF7F0] leading-snug">
              &ldquo;Once you learn to read, you will be forever free.&rdquo;
            </blockquote>
            <p className="text-xs uppercase tracking-wider text-[#C9A227] font-bold">
              — Frederick Douglass
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-2 text-xs text-[#9BB5D7]">
            <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
            <span>Instant Membership with 14-Day Lending Access</span>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              New Membership
            </div>
            <h2 className="font-serif font-black text-3xl text-[#172033] tracking-tight">
              Create Account
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Register as a reader to borrow volumes and track your reading journey.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(handleFormSubmit)}
            noValidate
            className="space-y-3.5"
          >
            {/* Username Input */}
            <div>
              <label
                htmlFor="signup-username"
                className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1"
              >
                Full Name
              </label>
              <input
                id="signup-username"
                type="text"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.username)}
                placeholder="e.g. John Doe"
                {...register("username", {
                  required: "Full name is required.",
                  validate: (value) =>
                    value.trim().length >= 3 ||
                    "Full name must be at least 3 characters.",
                })}
                className={getInputClassName(Boolean(errors.username))}
              />
              {errors.username && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.username.message}</span>
                </p>
              )}
            </div>

            {/* Email Input */}
            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1"
              >
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.email)}
                placeholder="name@example.com"
                {...register("email", {
                  required: "Email address is required.",
                  validate: (value) =>
                    EMAIL_PATTERN.test(value.trim()) ||
                    "Please enter a valid email address.",
                })}
                className={getInputClassName(Boolean(errors.email))}
              />
              {errors.email && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="signup-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={passwordShown ? "text" : "password"}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.password)}
                  placeholder="••••••••"
                  {...register("password", {
                    required: "Password is required.",
                    minLength: {
                      value: 8,
                      message: "Password must be at least 8 characters.",
                    },
                  })}
                  className={getInputClassName(Boolean(errors.password), "pr-11")}
                />
                <button
                  type="button"
                  aria-label={passwordShown ? "Hide password" : "Show password"}
                  onClick={() => setPasswordShown(!passwordShown)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033]"
                >
                  {passwordShown ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.password.message}</span>
                </p>
              )}
            </div>

            {/* Confirm Password Input */}
            <div>
              <label
                htmlFor="signup-confirm-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="signup-confirm-password"
                  type={confirmPasswordShown ? "text" : "password"}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  placeholder="••••••••"
                  {...register("confirmPassword", {
                    required: "Please confirm your password.",
                    validate: (value) =>
                      value === getValues("password") || "Passwords do not match.",
                  })}
                  className={getInputClassName(
                    Boolean(errors.confirmPassword),
                    "pr-11"
                  )}
                />
                <button
                  type="button"
                  aria-label={
                    confirmPasswordShown
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  onClick={() => setConfirmPasswordShown(!confirmPasswordShown)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033]"
                >
                  {confirmPasswordShown ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.confirmPassword.message}</span>
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-6 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all flex items-center justify-center gap-2 mt-3 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Reader Account</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Link */}
          <div className="mt-6 pt-4 border-t border-[#EFE9DC] text-center text-xs text-[#64748B]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-[#6E2638] hover:text-[#172033] hover:underline"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
