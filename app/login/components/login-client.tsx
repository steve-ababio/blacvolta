"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/app/context/auth-context";
import LoadingPage from "@/app/components/loading-page/loading-page";
import {
  AUTH_ENDPOINTS,
  AuthTokenResponse,
  OAuthCancelledError,
  extractAuthErrorMessage,
  signInWithApple,
  signInWithGoogle,
} from "@/app/utils/oauth";
import { initFirebaseAnalytics } from "@/app/lib/firebase";
import { HeroEntrance, HeroItem } from "@/app/components/motion/scroll-reveal";

interface Testimonial {
  quote: string;
  author: string;
  role: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Working with this team was a game-changer. The design felt incredibly intuitive, and everything was tailored perfectly to our needs. We've already seen a noticeable improvement in user engagement.",
    author: "Aathif Thajudeen",
    role: "Product Designer at Meta",
  },
  {
    quote:
      "BlacVolta made event check-ins effortless from the very first night. Our guests moved through the doors twice as fast with zero friction.",
    author: "Kwame Mensah",
    role: "Creative Director at Accra Nights",
  },
  {
    quote:
      "From curated lifestyle perks to seamless ticketing, everything lives in one place. It has completely elevated how our community connects.",
    author: "Ama Boateng",
    role: "Founder at Studio Volta",
  },
  {
    quote:
      "The dashboard gives our team real-time visibility into ticket sales and attendance without any clutter or learning curve.",
    author: "David Osei",
    role: "Operations Lead at Rhythm Collective",
  },
  {
    quote:
      "Clean, fast, and thoughtfully crafted for the creative economy. Signing in and managing our events feels effortless every single time.",
    author: "Nadia Kumi",
    role: "Head of Partnerships at AfroCulture",
  },
];

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 fill-current"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
    </svg>
  );
}

export default function LoginClient() {
  const router = useRouter();
  const { isAuthenticated, isAuthReady, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState<"google" | "apple" | null>(
    null
  );
  const [activeSlide, setActiveSlide] = useState(1);

  const isBusy = isSubmitting || oauthProvider !== null;
  const currentTestimonial = TESTIMONIALS[activeSlide];

  const getRedirectTarget = useCallback(() => {
    if (typeof window === "undefined") return "/";
    const next = new URLSearchParams(window.location.search).get("redirect");
    return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  }, []);

  useEffect(() => {
    if (isAuthReady && isAuthenticated) {
      router.replace(getRedirectTarget());
    }
  }, [isAuthReady, isAuthenticated, router, getRedirectTarget]);

  useEffect(() => {
    void initFirebaseAnalytics();
  }, []);

  const completeAuthSession = (
    payload: AuthTokenResponse,
    fallbackError: string
  ): boolean => {
    const accessToken = payload?.data?.tokens?.accessToken;
    const refreshToken = payload?.data?.tokens?.refreshToken ?? "";
    const user = payload?.data?.user;

    if (!payload?.success || !accessToken) {
      setError(payload?.message || fallbackError);
      return false;
    }

    login(accessToken, refreshToken, user);
    router.push(getRedirectTarget());
    return true;
  };

  const handlePrevSlide = () => {
    setActiveSlide((prev) =>
      prev === 0 ? TESTIMONIALS.length - 1 : prev - 1
    );
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) =>
      prev === TESTIMONIALS.length - 1 ? 0 : prev + 1
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isBusy) return;
    setError(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post<AuthTokenResponse>(
        AUTH_ENDPOINTS.login,
        {
          email: trimmedEmail,
          password,
        },
        { withCredentials: true, timeout: 45000 }
      );

      completeAuthSession(
        response.data,
        "Unable to sign in. Please try again."
      );
    } catch (err) {
      setError(
        extractAuthErrorMessage(err, "Invalid email or password. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuthClick = async (provider: "google" | "apple") => {
    if (isBusy) return;
    setError(null);
    setStatusMessage(null);
    setOauthProvider(provider);

    try {
      const payload =
        provider === "google"
          ? await signInWithGoogle()
          : await signInWithApple();

      const label = provider === "google" ? "Google" : "Apple";
      completeAuthSession(payload,
        `Unable to complete ${label} sign-in. Please try again.`
      );
    } catch (err) {
      if (err instanceof OAuthCancelledError) {
        setStatusMessage(err.message);
      } else {
        const label = provider === "google" ? "Google" : "Apple";
        setError(
          extractAuthErrorMessage(
            err,
            `${label} sign-in failed. Please try again.`
          )
        );
      }
    } finally {
      setOauthProvider(null);
    }
  };

  const handleForgotPassword = () => {
    setError(null);
    setStatusMessage(
      email.trim()
        ? `Password reset instructions can be sent to ${email.trim()} once connected.`
        : "Enter your email above to request a password reset."
    );
  };

  if (!isAuthReady || isAuthenticated) {
    return <LoadingPage />;
  }

  return (
    <main className="min-h-screen w-full bg-[#0a0a0c] text-white md:flex items-center justify-center p-0 sm:p-6 lg:p-10 font-kamerik">
      <div className="w-full max-w-[1200px] min-h-screen md:min-h-[620px] lg:h-[680px] bg-black sm:rounded-[20px] grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
        {/* Left Column: Sign In Form */}
        <section className="flex flex-col items-center justify-center px-6 py-12 sm:px-8 lg:px-14">
          <HeroEntrance className="w-full max-w-[380px]">
          <HeroItem variant="cinematic">
            <div className="text-center">
              <h1 className="text-[22px] sm:text-2xl font-semibold tracking-tight text-white">
                Welcome back to BlacVolta!
              </h1>
              <p className="mt-1.5 text-xs sm:text-[13px] text-zinc-400">
                Please enter your details to sign in your account
              </p>
            </div>

            {/* OAuth Providers */}
            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleOAuthClick("google")}
                disabled={isBusy}
                className="w-full h-11 rounded-lg border border-white/[0.14] bg-white/[0.02] hover:bg-white/[0.07] hover:border-white/25 text-white text-[13px] font-medium flex items-center justify-center gap-2.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {oauthProvider === "google" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                <span>
                  {oauthProvider === "google"
                    ? "Connecting to Google..."
                    : "Continue with Google"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleOAuthClick("apple")}
                disabled={isBusy}
                className="w-full h-11 rounded-lg border border-white/[0.14] bg-white/[0.02] hover:bg-white/[0.07] hover:border-white/25 text-white text-[13px] font-medium flex items-center justify-center gap-2.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {oauthProvider === "apple" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <AppleIcon />
                )}
                <span>
                  {oauthProvider === "apple"
                    ? "Connecting to Apple..."
                    : "Continue with Apple"}
                </span>
              </button>
            </div>

            <div className="my-5 text-center text-xs text-zinc-500">
              Or sign with
            </div>

            {/* Credentials Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-zinc-200 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="johndoe@gmail.com"
                  className="w-full h-11 rounded-lg border border-white/[0.14] bg-white/[0.02] px-3.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:border-white/40 focus:bg-white/[0.04] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-zinc-200 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="minimum 8 character"
                    className="w-full h-11 rounded-lg border border-white/[0.14] bg-white/[0.02] pl-3.5 pr-10 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:border-white/40 focus:bg-white/[0.04] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2"
                >
                  {error}
                </p>
              )}
                <Link
                href="/download"
                className="text-[11px] underline pt-3 text-zinc-400 hover:text-zinc-400 transition-colors"
              >
                Create account
              </Link>
              {statusMessage && !error && (
                <p
                  role="status"
                  className="text-xs text-zinc-300 bg-white/[0.05] border border-white/10 rounded-md px-3 py-2"
                >
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="mt-2 w-full h-11 rounded-lg bg-white text-black font-semibold text-sm hover:bg-zinc-200 active:scale-[0.99] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Sign In</span>
              </button>
            </form>

            <div className="mt-5 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-zinc-400 underline underline-offset-4 hover:text-white transition-colors"
              >
                Forgot password?
              </button>
              <Link
                href="/"
                className="text-[11px] text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                Back to BlacVolta
              </Link>
            </div>
          </HeroItem>
          </HeroEntrance>
        </section>

        {/* Right Column: Atmospheric Horizon & Testimonial Carousel */}
        <section className="hidden lg:block p-3 h-full">
          <HeroEntrance className="h-full w-full" delayChildren={0.14}>
          <HeroItem variant="zoom" duration={0.95} className="relative h-full w-full rounded-[14px] overflow-hidden flex flex-col justify-end p-8 select-none bg-[#273844]">
            {/* Sky & Dusk Gradient Backdrop */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, #4b616e 0%, #5b6d76 28%, #867d70 54%, #a87b63 66%, #454a36 74%, #151710 100%)",
              }}
            />

            {/* Minimalist Arch & Glowing Sun Orb */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-[21%] flex justify-center pointer-events-none"
            >
              <div className="relative w-[360px] h-[360px] rounded-full bg-gradient-to-b from-[#172834]/95 via-[#2a3b45]/80 to-[#6d594b]/30 shadow-2xl flex items-end justify-center overflow-hidden">
                <div
                  className="w-[215px] h-[215px] rounded-full translate-y-12"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 42%, #f4ded2 0%, #e5b79f 48%, #c9866d 82%, rgba(201,134,109,0.2) 100%)",
                    boxShadow: "0 0 80px 18px rgba(244, 200, 174, 0.25)",
                  }}
                />
              </div>
            </div>

            {/* Rolling Horizon Hills & Warm Ground Glow */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 260"
              preserveAspectRatio="none"
              className="absolute inset-x-0 bottom-0 w-full h-[42%] pointer-events-none"
            >
              <defs>
                <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#65533e" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#1b1c12" stopOpacity="1" />
                </linearGradient>
                <linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3c4026" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#181a0f" stopOpacity="1" />
                  <stop offset="100%" stopColor="#070805" stopOpacity="1" />
                </linearGradient>
                <radialGradient id="sunPath" cx="50%" cy="15%" r="55%">
                  <stop offset="0%" stopColor="#d99a7e" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#d99a7e" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path
                d="M0,78 Q140,42 300,66 T600,56 L600,260 L0,260 Z"
                fill="url(#hillFar)"
              />
              <path
                d="M0,104 Q180,82 350,96 T600,88 L600,260 L0,260 Z"
                fill="url(#hillNear)"
              />
              <ellipse cx="300" cy="110" rx="220" ry="95" fill="url(#sunPath)" />
            </svg>

            {/* Bottom Readability Vignette */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
            />

            {/* Carousel Overlay Content */}
            <div className="relative z-10">
              {/* Pagination Dots */}
              <div
                className="flex items-center gap-1.5 mb-4"
                role="tablist"
                aria-label="Testimonial slides"
              >
                {TESTIMONIALS.map((item, index) => {
                  const isActive = index === activeSlide;
                  return (
                    <button
                      key={item.author}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show testimonial ${index + 1}`}
                      onClick={() => setActiveSlide(index)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? "w-2.5 bg-white"
                          : "w-1.5 bg-white/40 hover:bg-white/70"
                      }`}
                    />
                  );
                })}
              </div>

              <blockquote className="text-white text-[15px] leading-relaxed font-normal min-h-[96px]">
                {currentTestimonial.quote}
              </blockquote>

              <div className="mt-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">
                    {currentTestimonial.author}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {currentTestimonial.role}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    aria-label="Previous testimonial"
                    className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    aria-label="Next testimonial"
                    className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </HeroItem>
          </HeroEntrance>
        </section>
      </div>
    </main>
  );
}
