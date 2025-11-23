// app/auth/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthPage() {
    const [mode, setMode] = useState<"signin" | "signup">("signin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [repeatPassword, setRepeatPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const params = useSearchParams();
    const redirectTo = params.get("redirectTo") || "/dashboard";

    // If already logged in → redirect immediately
    useEffect(() => {
        fetch("/api/auth/me", { credentials: "include" }).then(r => {
            if (r.ok) router.replace(decodeURIComponent(redirectTo));
        });
    }, [router, redirectTo]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/signup";
        const body = mode === "signin"
            ? { email, password }
            : { username, email, password };

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                credentials: "include", // ← THIS IS REQUIRED
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Something went wrong");
                setLoading(false);
                return;
            }

            // SUCCESS
            router.push(decodeURIComponent(redirectTo));
            router.refresh();
        } catch {
            setError("Network error");
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-r from-blue-600 to-purple-600">
            <div className="hidden md:flex w-1/2 justify-center items-center text-white p-16">
                <div>
                    <h1 className="text-5xl font-bold mb-4">Access Play</h1>
                    <p className="text-xl">Gaming for everyone</p>
                </div>
            </div>

            <div className="w-full md:w-1/2 bg-white flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    <div className="flex justify-center gap-8 mb-8">
                        <button onClick={() => setMode("signin")} className={`px-6 py-2 rounded-full font-bold ${mode === "signin" ? "bg-gray-200" : "text-gray-500"}`}>Sign In</button>
                        <button onClick={() => setMode("signup")} className={`px-6 py-2 rounded-full font-bold ${mode === "signup" ? "bg-gray-200" : "text-gray-500"}`}>Sign Up</button>
                    </div>

                    {error && <p className="text-red-500 text-center mb-4">{error}</p>}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === "signup" && (
                            <input required disabled={loading} value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full px-4 py-3 border rounded-lg" />
                        )}
                        <input required disabled={loading} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full px-4 py-3 border rounded-lg" />
                        <input required disabled={loading} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-3 border rounded-lg" />
                        {mode === "signup" && (
                            <input required disabled={loading} type="password" value={repeatPassword} onChange={e => setRepeatPassword(e.target.value)} placeholder="Repeat Password" className="w-full px-4 py-3 border rounded-lg" />
                        )}
                        <button disabled={loading} type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50">
                            {loading ? "Loading..." : mode === "signin" ? "Sign In" : "Sign Up"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}