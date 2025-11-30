"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Custom SVG icons representing different accessibility features
import EyeIcon from "@/components/icons/eyeIcon";
import EarIcon from "@/components/icons/earIcon";
import HandIcon from "@/components/icons/handIcon";
import BrainIcon from "@/components/icons/brainIcon"; // Note: was incorrectly named gamepadIcon before
import GamepadIcon from "@/components/icons/gamepadIcon";

export default function Page() {
    // ===================================================================
    // STATE MANAGEMENT
    // ===================================================================

    // Toggle between Sign In and Sign Up modes
    const [mode, setMode] = useState<"signin" | "signup">("signin");

    // Form field states
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState(""); // Only used in signup
    const [repeatPassword, setRepeatPassword] = useState(""); // Only used in signup

    // UI feedback states
    const [error, setError] = useState(""); // Global form error message
    const [loading, setLoading] = useState(false); // Submit button loading state

    // Forgot Password Modal states
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotStatus, setForgotStatus] = useState<"idle" | "loading" | "sent">("idle");
    const [forgotError, setForgotError] = useState("");

    // Accessibility: Dynamic text size adjustment (for visual impairments)
    const [textSize, setTextSize] = useState<"normal" | "large" | "xl">("normal");

    // ===================================================================
    // NEXT.JS ROUTING & URL PARAMS
    // ===================================================================

    const router = useRouter();
    const searchParams = useSearchParams();
    // Allows redirecting user after login (e.g., from a protected page)
    const redirectTo = searchParams.get("redirectTo") || "/dashboard";

    // Refs for accessibility focus management
    const formRef = useRef<HTMLFormElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    // ===================================================================
    // EFFECT: Check if user is already logged in
    // ===================================================================

    useEffect(() => {
        // On page load, check if session exists via /api/auth/me
        fetch("/api/auth/me", { credentials: "include" })
            .then((r) => {
                console.log("redir? " + r.statusText);
                if (r.ok) {
                    // User is authenticated → redirect immediately
                    router.replace(decodeURIComponent(redirectTo));
                }
            })
            .catch(() => {
                // Silently ignore network errors (user likely not logged in)
            });
    }, [router, redirectTo]);

    // ===================================================================
    // EFFECT: Trap focus inside Forgot Password modal (WCAG compliance)
    // ===================================================================

    useEffect(() => {
        if (!showForgotModal) return;

        // Find all focusable elements inside the modal
        const focusable = modalRef.current?.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable?.[0] as HTMLElement;
        const last = focusable?.[focusable.length - 1] as HTMLElement;

        const handleTab = (e: KeyboardEvent) => {
            if (e.key === "Tab") {
                // Shift + Tab on first element → go to last
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last?.focus();
                }
                // Tab on last element → go to first
                else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first?.focus();
                }
            }
            // Allow closing modal with Escape key
            if (e.key === "Escape") setShowForgotModal(false);
        };

        // Auto-focus first input when modal opens
        first?.focus();
        document.addEventListener("keydown", handleTab);

        // Cleanup listener on unmount/close
        return () => document.removeEventListener("keydown", handleTab);
    }, [showForgotModal]);

    // ===================================================================
    // HANDLE FORM SUBMISSION (Sign In / Sign Up)
    // ===================================================================

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        // === Signup-specific validation ===
        if (mode === "signup") {
            if (!username.trim()) {
                setError("Username required");
                setLoading(false);
                return;
            }
            if (password !== repeatPassword) {
                setError("Passwords do not match");
                setLoading(false);
                return;
            }
            if (password.length < 6) {
                setError("Password must be at least 6 characters");
                setLoading(false);
                return;
            }
        }

        // Choose correct API endpoint and payload
        const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/signup";
        const body = mode === "signin"
            ? { email, password }
            : { username, email, password };

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                credentials: "include", // Important for session cookies
            });

            const data = await res.json();

            if (!res.ok) {
                // Server returned error (e.g. invalid credentials)
                setError(data.error || "Something went wrong");
                setLoading(false);
                return;
            }

            // Success → redirect to intended page and refresh session
            router.push(decodeURIComponent(redirectTo));
            router.refresh();
        } catch (err) {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    // ===================================================================
    // HANDLE FORGOT PASSWORD REQUEST
    // ===================================================================

    async function handleForgotPassword(e: React.FormEvent) {
        e.preventDefault();
        setForgotError("");
        setForgotStatus("loading");

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: forgotEmail }),
            });

            if (res.ok) {
                setForgotStatus("sent"); // Show success message
            } else {
                const data = await res.json();
                setForgotError(data.error || "Something went wrong");
                setForgotStatus("idle");
            }
        } catch {
            setForgotError("Network error. Please try again.");
            setForgotStatus("idle");
        }
    }

    // ===================================================================
    // DYNAMIC TEXT SIZE CLASSES (Accessibility Feature)
    // ===================================================================

    const textSizeClasses = {
        normal: "text-base",   // Default size
        large:  "text-lg",     // Larger text
        xl:     "text-xl",     // Extra large
    };

    // ===================================================================
    // RENDER UI
    // ===================================================================

    return (
        <>
            {/* Full-screen layout with responsive two-panel design */}
            <div className={`min-h-screen flex flex-col md:flex-row bg-white ${textSizeClasses[textSize]}`}>

                {/* ============================================== */}
                {/* LEFT PANEL – Hero Section (Accessibility Focus) */}
                {/* ============================================== */}
                <div className="relative w-full md:w-1/2 bg-gradient-to-br from-[var(--blue-main)] to-[var(--purple-main)] text-white p-10 md:p-16 flex flex-col justify-center">

                    {/* Logo and App Name */}
                    <div className="flex items-center mb-10">
                        <div className="bg-white/20 rounded-full p-4 mr-4">
                            <GamepadIcon className="w-12 h-12" aria-hidden="true" />
                        </div>
                        <h1 className="text-4xl font-bold">Access Play</h1>
                    </div>

                    <p className="text-lg opacity-90 mb-12">Gaming for everyone</p>

                    {/* Text Size Accessibility Control */}
                    <div className="mb-12">
                        <p className="text-sm opacity-80 mb-3">Text Size</p>
                        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full p-2 w-fit border border-white/20">
                            <button
                                onClick={() => setTextSize("normal")}
                                aria-label="Normal text size"
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                    textSize === "normal"
                                        ? "bg-white text-[var(--blue-main)] shadow-md"
                                        : "text-white hover:bg-white/20"
                                }`}
                            >
                                A
                            </button>
                            <button
                                onClick={() => setTextSize("large")}
                                aria-label="Large text size"
                                className={`px-4 py-2 rounded-full text-lg font-medium transition-all ${
                                    textSize === "large"
                                        ? "bg-white text-[var(--blue-main)] shadow-md"
                                        : "text-white hover:bg-white/20"
                                }`}
                            >
                                A
                            </button>
                            <button
                                onClick={() => setTextSize("xl")}
                                aria-label="Extra large text size"
                                className={`px-4 py-2 rounded-full text-xl font-bold transition-all ${
                                    textSize === "xl"
                                        ? "bg-white text-[var(--blue-main)] shadow-md"
                                        : "text-white hover:bg-white/20"
                                }`}
                            >
                                A
                            </button>
                        </div>
                    </div>

                    {/* Accessibility Feature Highlights */}
                    <ul className="space-y-8 text-white/95" role="list">
                        {[
                            { Icon: EyeIcon, title: "Visual Accessibility", desc: "Games designed for blind and visually impaired players" },
                            { Icon: EarIcon, title: "Hearing Support", desc: "Audio-free gaming experiences for deaf players" },
                            { Icon: HandIcon, title: "Motor Accessibility", desc: "Games adapted for limited mobility" },
                            { Icon: BrainIcon, title: "Cognitive Support", desc: "Simple, clear interfaces for all cognitive abilities" },
                        ].map(({ Icon, title, desc }) => (
                            <li key={title} className="flex items-start gap-5">
                                <Icon className="w-10 h-10 flex-shrink-0 mt-1" aria-hidden="true" />
                                <div>
                                    <p className="font-semibold text-lg">{title}</p>
                                    <p className="text-sm opacity-80">{desc}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* ============================================== */}
                {/* RIGHT PANEL – Authentication Form */}
                {/* ============================================== */}
                <div className="w-full md:w-1/2 bg-white p-8 md:p-16 lg:p-20 flex flex-col justify-center">

                    {/* Sign In / Sign Up Toggle Buttons */}
                    <div className="flex justify-center gap-8 mb-10">
                        <button
                            onClick={() => setMode("signin")}
                            aria-pressed={mode === "signin"}
                            className={`px-6 py-2.5 text-sm font-semibold rounded-full transition-all ${
                                mode === "signin"
                                    ? "bg-gray-100 text-gray-900 border border-gray-300"
                                    : "text-gray-400 hover:text-gray-600"
                            }`}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => setMode("signup")}
                            aria-pressed={mode === "signup"}
                            className={`px-6 py-2.5 text-sm font-semibold rounded-full transition-all ${
                                mode === "signup"
                                    ? "bg-gray-100 text-gray-900 border border-gray-300"
                                    : "text-gray-400 hover:text-gray-600"
                            }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Welcome Message */}
                    <div className="text-center md:text-left mb-8">
                        <h2 className="text-3xl font-bold text-gray-900">
                            {mode === "signin" ? "Welcome back" : "Welcome"}
                        </h2>
                        <p className="text-gray-500 mt-2">
                            {mode === "signin" ? "Sign in" : "Sign up"} to discover accessible games tailored for you
                        </p>
                    </div>

                    {/* Global Error Alert */}
                    {error && (
                        <div role="alert" className="text-red-600 text-center font-medium bg-red-50 py-3 rounded-lg mb-6">
                            {error}
                        </div>
                    )}

                    {/* Main Authentication Form */}
                    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 max-w-md mx-auto w-full">

                        {/* Username Field (Signup only) */}
                        {mode === "signup" && (
                            <div>
                                <label htmlFor="username" className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    disabled={loading}
                                    placeholder="Choose a username"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                />
                            </div>
                        )}

                        {/* Email Field */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">Email address</label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                                placeholder="you@example.com"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            />
                        </div>

                        {/* Password Field */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            />
                        </div>

                        {/* Repeat Password (Signup only) */}
                        {mode === "signup" && (
                            <div>
                                <label htmlFor="repeatPassword" className="block text-sm font-semibold text-gray-700 mb-1">Repeat Password</label>
                                <input
                                    id="repeatPassword"
                                    type="password"
                                    value={repeatPassword}
                                    onChange={(e) => setRepeatPassword(e.target.value)}
                                    required
                                    disabled={loading}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                />
                            </div>
                        )}

                        {/* Remember Me + Forgot Password Link */}
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 rounded text-blue-600" />
                                <span>Remember me</span>
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowForgotModal(true)}
                                className="text-blue-600 font-medium hover:underline"
                            >
                                Forgot password?
                            </button>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-[var(--blue-main)] text-white font-semibold rounded-lg hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-md"
                        >
                            {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-10 flex items-center">
                        <span className="flex-1 h-px bg-gray-300"></span>
                        <span className="px-4 text-sm text-gray-500">Or continue with</span>
                        <span className="flex-1 h-px bg-gray-300"></span>
                    </div>

                    {/* OAuth Buttons (Mock endpoints for demo) */}
                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                        <button
                            onClick={() => window.location.href = "/api/auth/mock-oauth?provider=google"}
                            className="flex items-center justify-center gap-3 py-3.5 px-6 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium text-gray-700 shadow-sm transition"
                            aria-label="Continue with Google"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24"> {/* Google SVG */} </svg>
                            Google
                        </button>

                        <button
                            onClick={() => window.location.href = "/api/auth/mock-oauth?provider=apple"}
                            className="flex items-center justify-center gap-3 py-3.5 px-6 bg-black text-white rounded-xl hover:bg-gray-900 font-medium shadow-sm transition"
                            aria-label="Continue with Apple"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"> {/* Apple SVG */} </svg>
                            Apple
                        </button>
                    </div>
                </div>

                {/* ============================================== */}
                {/* FORGOT PASSWORD MODAL (Accessible Overlay) */}
                {/* ============================================== */}
                {showForgotModal && (
                    <div
                        className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
                        onClick={() => setShowForgotModal(false)} // Click outside to close
                    >
                        <div
                            ref={modalRef}
                            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8"
                            onClick={(e) => e.stopPropagation()} // Prevent close when clicking inside
                        >
                            {/* Success State */}
                            {forgotStatus === "sent" ? (
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <h3 className="text-2xl font-bold mb-2">Check your email</h3>
                                    <p className="text-gray-600 mb-6">
                                        If an account exists for <strong>{forgotEmail}</strong>, we've sent a password reset link.
                                    </p>
                                    <button
                                        onClick={() => {
                                            setShowForgotModal(false);
                                            setForgotStatus("idle");
                                            setForgotEmail("");
                                        }}
                                        className="w-full py-3 bg-[var(--blue-main)] text-white rounded-lg font-semibold hover:opacity-90 transition"
                                    >
                                        Back to Sign In
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <h3 className="text-2xl font-bold mb-2">Forgot Password?</h3>
                                    <p className="text-gray-600 mb-6">Enter your email and we'll send you a reset link.</p>

                                    {forgotError && (
                                        <p role="alert" className="text-red-600 text-sm text-center mb-4">{forgotError}</p>
                                    )}

                                    <form onSubmit={handleForgotPassword} className="space-y-4">
                                        <input
                                            type="email"
                                            value={forgotEmail}
                                            onChange={(e) => setForgotEmail(e.target.value)}
                                            required
                                            placeholder="your@email.com"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            disabled={forgotStatus === "loading"}
                                        />
                                        <div className="flex gap-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowForgotModal(false);
                                                    setForgotStatus("idle");
                                                    setForgotError("");
                                                    setForgotEmail("");
                                                }}
                                                className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={forgotStatus === "loading" || !forgotEmail.includes("@")}
                                                className="flex-1 py-3 bg-[var(--blue-main)] text-white rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition"
                                            >
                                                {forgotStatus === "loading" ? "Sending..." : "Send Reset Link"}
                                            </button>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}