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
                credentials: "include", // THIS sends/receives cookies
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Login failed");
                setLoading(false);
                return;
            }

            // SUCCESS → go where user wanted
            router.push(decodeURIComponent(redirectTo));
            router.refresh();
        } catch (err) {
            setError("Network error");
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen bg-[linear-gradient(to_right,var(--blue-main),var(--purple-main))]">

            {/* LEFT SECTION – unchanged */}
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
            <div className="w-full md:w-1/2 bg-white flex flex-col justify-center px-10 md:px-24 py-12 rounded-l-3xl shadow-xl">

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

                {error && <p className="text-red-500 mb-4 text-center">{error}</p>}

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
                        <a href="#" className="text-blue-600 font-medium hover:underline">Forgot password?</a>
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

                {/* SOCIAL – unchanged */}
                <div className="my-8 flex items-center">
                    <span className="flex-1 h-px bg-gray-300" />
                    <span className="px-4 text-gray-500 text-sm">Or continue with</span>
                    <span className="flex-1 h-px bg-gray-300" />
                </div>

                <div className="flex space-x-4">
                    <button className="w-1/2 py-3 border rounded-lg flex items-center justify-center space-x-2 hover:bg-gray-50 transition">
                        <span className="text-2xl">G</span>
                        <span>Google</span>
                    </button>
                    <button className="w-1/2 py-3 border rounded-lg flex items-center justify-center space-x-2 hover:bg-gray-50 transition">
                        <span className="text-2xl">Apple</span>
                        <span>Apple</span>
                    </button>
                </div>
            </div>
        </div>
    );
}