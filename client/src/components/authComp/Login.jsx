import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Eye, EyeOff, BookOpen, LogIn, Sparkles, Shield } from "lucide-react";
import { login } from "../../service/Auth Operations/authOpeation";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { register, handleSubmit, reset } = useForm();
  const [passwordShown, setPasswordShown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFormSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await dispatch(login(data, navigate));
      reset();
    } finally {
      setIsSubmitting(false);
    }
  };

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
              Digital Archive & Portal
            </p>
          </div>

          {/* Quote */}
          <div className="relative z-10 space-y-3">
            <blockquote className="font-serif italic text-lg text-[#FAF7F0] leading-snug">
              "A library is not a luxury but one of the necessities of life."
            </blockquote>
            <p className="text-xs uppercase tracking-wider text-[#C9A227] font-bold">
              — Henry Ward Beecher
            </p>
          </div>

          <div className="relative z-10 text-[11px] text-[#9BB5D7]">
            Central Access for Readers & Library Administrators
          </div>
        </div>

        {/* Right Side: Modern Login Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Member Access
            </div>
            <h2 className="font-serif font-black text-3xl text-[#172033] tracking-tight">
              Welcome Back
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Sign in to manage your active loans or administer the catalog.
            </p>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            {/* Email Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="name@example.com"
                {...register("email", { required: true })}
                className="w-full px-4 py-3 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227] transition-all"
              />
            </div>

            {/* Password Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#172033]">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-[#6E2638] hover:text-[#172033] hover:underline transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={passwordShown ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  {...register("password", { required: true })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227] transition-all pr-11"
                />
                <button
                  type="button"
                  onClick={() => setPasswordShown(!passwordShown)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033] transition-colors"
                >
                  {passwordShown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {isSubmitting ? "Authenticating..." : "Sign In to Library"}
            </button>
          </form>

          {/* Footer Link */}
          <div className="mt-8 pt-6 border-t border-[#EFE9DC] text-center text-xs text-[#64748B]">
            Don't have a library account yet?{" "}
            <Link
              to="/signup"
              className="font-bold text-[#6E2638] hover:text-[#172033] hover:underline"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
