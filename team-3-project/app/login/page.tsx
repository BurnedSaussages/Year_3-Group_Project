"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import EyeIcon from "@/components/icons/eyeIcon";
import EarIcon from "@/components/icons/earIcon";
import HandIcon from "@/components/icons/handIcon";
import BrainIcon from "@/components/icons/brainIcon";
import GamepadIcon from "@/components/icons/gamepadIcon";

export default function Page() {
    const [mode, setMode] = useState<"signin" | "signup">("signin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [repeatPassword, setRepeatPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Forgot Password Modal States
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotStatus, setForgotStatus] = useState<"idle" | "loading" | "sent">("idle");
    const [forgotError, setForgotError] = useState("");

    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("redirectTo") || "/dashboard";

    // Auto-redirect if already logged in
    useEffect(() => {
        fetch("/api/auth/me", { credentials: "include" })
            .then(r => r.ok && router.replace(decodeURIComponent(redirectTo)))
            .catch(() => {});
    }, [router, redirectTo]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (mode === "signup") {
            if (!username.trim()) return setError("Username required");
            if (password !== repeatPassword) return setError("Passwords do not match");
            if (password.length < 6) return setError("Password too short");
        }

        const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/signup";
        const body = mode === "signin"
            ? { email, password }
            : { username, email, password };

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                credentials: "include",
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Login failed");
                setLoading(false);
                return;
            }

            router.push(decodeURIComponent(redirectTo));
            router.refresh();
        } catch (err) {
            setError("Network error");
            setLoading(false);
        }
    }

    // Handle Forgot Password Submit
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

            const data = await res.json();

            if (res.ok) {
                setForgotStatus("sent");
            } else {
                setForgotError(data.error || "Something went wrong");
                setForgotStatus("idle");
            }
        } catch (err) {
            setForgotError("Network error. Please try again.");
            setForgotStatus("idle");
        }
    }

    return (
        <div className="flex min-h-screen bg-[linear-gradient(to_right,var(--blue-main),var(--purple-main))]">

            {/* LEFT SECTION */}
            <div className="hidden md:flex w-1/2 flex-col justify-center px-16 text-white">
                <div className="flex items-center mb-6">
                    <div className="bg-white bg-opacity-20 rounded-full p-4 mr-4">
                        <GamepadIcon className="w-12 h-12" />
                    </div>
                    <h1 className="text-4xl font-bold">Access Play</h1>
                </div>

                <p className="text-lg mb-10">Gaming for everyone</p>

                <ul className="space-y-8 text-white/90">
                    <li className="flex items-start space-x-5">
                        <EyeIcon className="w-10 h-10 flex-shrink-0" />
                        <div><p className="font-semibold">Visual Accessibility</p><p className="text-sm">Games designed for blind and visually impaired players</p></div>
                    </li>
                    <li className="flex items-start space-x-5">
                        <EarIcon className="w-10 h-10 flex-shrink-0" />
                        <div><p className="font-semibold">Hearing Support</p><p className="text-sm">Audio-free gaming experiences for deaf players</p></div>
                    </li>
                    <li className="flex items-start space-x-5">
                        <HandIcon className="w-10 h-10 flex-shrink-0" />
                        <div><p className="font-semibold">Motor Accessibility</p><p className="text-sm">Games adapted for limited mobility</p></div>
                    </li>
                    <li className="flex items-start space-x-5">
                        <BrainIcon className="w-10 h-10 flex-shrink-0" />
                        <div><p className="font-semibold">Cognitive Support</p><p className="text-sm">Simple, clear interfaces for all cognitive abilities</p></div>
                    </li>
                </ul>
            </div>

            {/* RIGHT SECTION */}
            <div className="w-full md:w-1/2 bg-white flex flex-col justify-center px-10 md:px-24 py-12 rounded-l-3xl shadow-xl relative">

                <div className="flex justify-center space-x-8 mb-10">
                    <button onClick={() => setMode("signin")} className={`px-6 py-2 border rounded-full font-semibold transition-colors ${mode === "signin" ? "bg-gray-100 text-gray-800 border-gray-300" : "text-gray-400 border-transparent"}`}>Sign In</button>
                    <button onClick={() => setMode("signup")} className={`px-6 py-2 border rounded-full font-semibold transition-colors ${mode === "signup" ? "bg-gray-100 text-gray-800 border-gray-300" : "text-gray-400 border-transparent"}`}>Sign Up</button>
                </div>

                {mode === "signin" ? (
                    <>
                        <h2 className="text-3xl font-bold mb-2 text-gray-900">Welcome back</h2>
                        <p className="text-gray-500 mb-8">Sign in to discover accessible games tailored for you</p>
                    </>
                ) : (
                    <>
                        <h2 className="text-3xl font-bold mb-2 text-gray-900">Welcome</h2>
                        <p className="text-gray-500 mb-8">Sign up to discover accessible games tailored for you</p>
                    </>
                )}

                {error && <p className="text-red-500 mb-4 text-center font-medium">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {mode === "signup" && (
                        <div>
                            <label className="block mb-1 text-sm font-semibold text-gray-700">Username</label>
                            <input type="text" value={username} onChange={e => setUsername(e.target.value)} required disabled={loading} className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter your username" />
                        </div>
                    )}

                    <div>
                        <label className="block mb-1 text-sm font-semibold text-gray-700">Email address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={loading} className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter your email" />
                    </div>

                    <div>
                        <label className="block mb-1 text-sm font-semibold text-gray-700">Password</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required disabled={loading} className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter your password" />
                    </div>

                    {mode === "signup" && (
                        <div>
                            <label className="block mb-1 text-sm font-semibold text-gray-700">Repeat Password</label>
                            <input type="password" value={repeatPassword} onChange={e => setRepeatPassword(e.target.value)} required disabled={loading} className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Repeat your password" />
                        </div>
                    )}

                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center space-x-2">
                            <input type="checkbox" className="rounded" />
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

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-lg text-white font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                        style={{ background: "var(--blue-main)" }}
                    >
                        {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Sign Up"}
                    </button>
                </form>

                {/* Social Login */}
                <div className="my-8 flex items-center">
                    <span className="flex-1 h-px bg-gray-300" />
                    <span className="px-4 text-gray-500 text-sm">Or continue with</span>
                    <span className="flex-1 h-px bg-gray-300" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => window.location.href = "/api/auth/mock-oauth?provider=google"} className="flex items-center justify-center gap-3 py-3 border rounded-lg hover:bg-gray-50 transition font-medium">
                        <svg className="w-6 h-6" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 6.75c1.63 0 3.06.56 4.21 1.65l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        Google
                    </button>
                    <button onClick={() => window.location.href = "/api/auth/mock-oauth?provider=apple"} className="flex items-center justify-center gap-3 py-3 border rounded-lg hover:bg-gray-50 transition font-medium">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.56 2.34-2.55 3.96-2.58 1.23-.03 2.39.85 3.16 1.05.8.21 1.61-.77 2.11-1.04 1.48-.79 3.13-.12 4.02.9.09.1.19.18.28.27.11.13.24.24.36.35 1.08 1.04 1.8 2.55 1.67 4.13-.5 6.1-4.97 8.98-9.55 8.98-.3 0-.6-.02-.89-.06z"/><path d="M15.55 4.86c-.96.94-2.17.65-2.91.13-.32-.23-.62-.49-.91-.77-.88-.87-1.5-2.1-1.34-3.37 1.03.1 2.05.77 2.71 1.63.63.82 1.03 1.84.94 2.9-.07.54-.36.99-.89 1.31-.15.09-.31.16-.48.22-.09-.78-.36-1.52-.94-2.05z"/></svg>
                        Apple
                    </button>
                </div>
            </div>

            {/* Forgot Password Modal */}
            {showForgotModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
                        {forgotStatus === "sent" ? (
                            <div className="text-center">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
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
                                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
                                >
                                    Back to Sign In
                                </button>
                            </div>
                        ) : (
                            <>
                                <h3 className="text-2xl font-bold mb-2">Forgot Password?</h3>
                                <p className="text-gray-600 mb-6">Enter your email and we'll send you a link to reset your password.</p>

                                {forgotError && <p className="text-red-500 text-sm mb-4 text-center">{forgotError}</p>}

                                <form onSubmit={handleForgotPassword}>
                                    <input
                                        type="email"
                                        value={forgotEmail}
                                        onChange={(e) => setForgotEmail(e.target.value)}
                                        required
                                        placeholder="your@email.com"
                                        className="w-full border rounded-lg px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                                            disabled={forgotStatus === "loading"}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={forgotStatus === "loading" || !forgotEmail.includes("@")}
                                            className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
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
    );
}