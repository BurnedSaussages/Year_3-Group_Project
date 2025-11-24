// app/auth/reset-password/page.tsx
"use client"; // Enables Client Component features in Next.js App Router

import { useSearchParams, useRouter } from "next/navigation"; // Next.js hooks for URL params and navigation
import { useState, useEffect } from "react"; // React hooks for state and side effects

/**
 * Main Reset Password Page Component
 * Allows users to set a new password using a secure token from password reset email
 */
export default function ResetPasswordPage() {
    // Form state
    const [password, setPassword] = useState("");                    // New password input
    const [confirmPassword, setConfirmPassword] = useState("");      // Confirm password input
    const [message, setMessage] = useState("");                      // Success message (e.g., "Password changed")
    const [error, setError] = useState("");                          // Error message display
    const [loading, setLoading] = useState(false);                  // Loading state during submission

    // Extract the token from URL query parameters (?token=abc123)
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    // Router instance for programmatic navigation
    const router = useRouter();

    // Validate token existence on component mount and when token changes
    useEffect(() => {
        if (!token) {
            setError("Invalid or missing reset token.");
        }
    }, [token]); // Re-run if token changes

    /**
     * Handle form submission
     * Validates inputs and sends reset request to backend API
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); // Prevent default form submission (page reload)

        // Reset previous messages
        setError("");
        setMessage("");

        // Client-side validation: passwords must match
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        // Enforce minimum password length
        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true); // Show loading state on button

        try {
            // Send POST request to password reset API endpoint
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ token, password }), // Send token + new password
            });

            const data = await res.json(); // Parse JSON response

            // Success: password was reset
            if (res.ok) {
                setMessage("Password changed successfully! Redirecting...");
                // Redirect to login page after 3 seconds
                setTimeout(() => router.push("/auth"), 3000);
            } else {
                // Server returned an error (e.g., invalid/expired token)
                setError(data.error || "Failed to reset password");
            }
        } catch (err) {
            // Network or unexpected error
            setError("Network error. Please try again.");
            console.error("Reset password error:", err);
        } finally {
            // Always stop loading when request completes
            setLoading(false);
        }
    };

    // If no token is present in URL → show invalid link screen
    if (!token) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="bg-white p-10 rounded-xl shadow-lg text-center max-w-md">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Invalid Link</h2>
                    <p className="text-gray-600 mb-6">
                        This password reset link is missing a token or has been used.
                    </p>
                    <button
                        onClick={() => router.push("/auth")}
                        className="text-blue-600 hover:underline font-medium"
                    >
                        Back to Login
                    </button>
                </div>
            </div>
        );
    }

    // Main reset password form (only shown if valid token exists)
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500">
            {/* Card container with glassmorphism effect */}
            <div className="bg-white/95 backdrop-blur p-10 rounded-2xl shadow-2xl max-w-md w-full mx-4 border border-white/20">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Set New Password</h1>
                    <p className="text-gray-600 mt-2">Choose a strong password you'll remember</p>
                </div>

                {/* Error message alert */}
                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 text-sm border border-red-200">
                        {error}
                    </div>
                )}

                {/* Success message alert */}
                {message && (
                    <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-6 text-sm border border-green-200">
                        {message}
                    </div>
                )}

                {/* Password reset form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* New Password Field */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            New Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition outline-none"
                            placeholder="Enter your new password"
                            autoComplete="new-password"
                        />
                    </div>

                    {/* Confirm Password Field */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition outline-none"
                            placeholder="Confirm your new password"
                            autoComplete="new-password"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading || password !== confirmPassword || password.length < 6}
                        className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg transform hover:scale-[1.02] active:scale-100"
                    >
                        {loading ? "Saving..." : "Reset Password"}
                    </button>
                </form>
            </div>
        </div>
    );
}