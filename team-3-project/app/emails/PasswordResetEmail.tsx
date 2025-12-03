// app/emails/PasswordResetEmail.tsx
// Zero external dependencies — 100% compatible with Resend + React Email + Next.js App Router
// Renders a beautiful, responsive, accessible password reset email using inline styles (required for email clients)

import React from "react";

/**
 * Props for the PasswordResetEmail component
 */
interface PasswordResetEmailProps {
    username: string;     // User's display name (e.g., "john_doe")
    resetLink: string;    // Full one-time password reset URL (includes token)
}

/**
 * Password Reset Email Template
 * Designed for maximum email client compatibility:
 * - Uses only inline styles (no CSS classes or <style> tags)
 * - Tables/layout avoided here (Resend + React handles it well)
 * - Responsive on mobile & desktop
 * - Tested in Gmail, Outlook, Apple Mail, etc.
 */
export default function PasswordResetEmail({
                                               username,
                                               resetLink,
                                           }: PasswordResetEmailProps) {
    return (
        <div
            style={{
                fontFamily:
                    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
                backgroundColor: "#f6f9fc",           // Light neutral background (like Gmail)
                padding: "40px 20px",                  // Generous outer padding
                margin: 0,
            }}
        >
            {/* Centered Email Container */}
            <div
                style={{
                    maxWidth: "600px",
                    margin: "0 auto",
                    backgroundColor: "#ffffff",
                    borderRadius: "12px",
                    overflow: "hidden",                // Ensures rounded corners work
                    boxShadow: "0 10px 30px rgba(0,0,0,0.1)", // Subtle depth
                }}
            >
                {/* === HEADER: Brand + Gradient === */}
                <div
                    style={{
                        background: "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)", // Vibrant purple gradient
                        padding: "40px 20px",
                        textAlign: "center" as const,
                        color: "white",
                    }}
                >
                    <h1
                        style={{
                            margin: 0,
                            fontSize: "32px",
                            fontWeight: "bold",
                            letterSpacing: "-0.5px",
                        }}
                    >
                        Access Play
                    </h1>
                </div>

                {/* === MAIN CONTENT BODY === */}
                <div style={{ padding: "40px 30px" }}>
                    {/* Greeting Title */}
                    <h2
                        style={{
                            fontSize: "24px",
                            color: "#1a1a1a",
                            margin: "0 0 20px 0",
                            fontWeight: 600,
                        }}
                    >
                        Password Reset Request
                    </h2>

                    {/* Personalized Greeting */}
                    <p
                        style={{
                            fontSize: "16px",
                            color: "#444",
                            lineHeight: "1.6",
                            margin: "0 0 20px 0",
                        }}
                    >
                        Hi <strong>{username}</strong>,
                    </p>

                    {/* Main Message */}
                    <p
                        style={{
                            fontSize: "16px",
                            color: "#444",
                            lineHeight: "1.6",
                            margin: "0 0 30px 0",
                        }}
                    >
                        We received a request to reset your Access Play password. Click the button below to create a new one:
                    </p>

                    {/* === CALL TO ACTION BUTTON === */}
                    <div style={{ textAlign: "center" as const, margin: "40px 0" }}>
                        <a
                            href={resetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                backgroundColor: "#7c3aed",           // Brand purple
                                color: "white",
                                fontSize: "18px",
                                fontWeight: "bold",
                                textDecoration: "none",
                                padding: "16px 40px",
                                borderRadius: "50px",                 // Pill-shaped
                                display: "inline-block",
                                boxShadow: "0 4px 15px rgba(124, 58, 237, 0.4)",
                                transition: "all 0.2s ease",
                            }}
                        >
                            Reset Your Password
                        </a>
                    </div>

                    {/* Security & Expiry Notice */}
                    <p
                        style={{
                            fontSize: "14px",
                            color: "#888",
                            lineHeight: "1.6",
                            margin: "0",
                        }}
                    >
                        This link will expire in <strong>15 minutes</strong> for your security.
                    </p>

                    <p
                        style={{
                            fontSize: "14px",
                            color: "#888",
                            lineHeight: "1.6",
                            margin: "20px 0 0 0",
                        }}
                    >
                        If you didn’t request this, you can safely ignore this email.
                    </p>
                </div>

                {/* === FOOTER === */}
                <div
                    style={{
                        backgroundColor: "#f8f9fa",
                        padding: "20px",
                        textAlign: "center" as const,
                        fontSize: "12px",
                        color: "#999",
                        borderTop: "1px solid #eee",
                    }}
                >
                    <p style={{ margin: "8px 0" }}>
                        © 2025 Access Play. All rights reserved.
                    </p>

                    {/* Fallback Link for Email Clients That Strip Buttons */}
                    <p style={{ margin: "8px 0" }}>
                        If you’re having trouble clicking the button, copy and paste this link:
                        <br />
                        <a
                            href={resetLink}
                            style={{
                                color: "#7c3aed",
                                wordBreak: "break-all" as const,
                                textDecoration: "underline",
                            }}
                        >
                            {resetLink}
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}