// app/emails/PasswordResetEmail.tsx
// ZERO dependencies – works 100% with Resend + Next.js App Router
import React from "react";

interface PasswordResetEmailProps {
    username: string;
    resetLink: string;
}

export default function PasswordResetEmail({
                                               username,
                                               resetLink,
                                           }: PasswordResetEmailProps) {
    return (
        <div style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            backgroundColor: "#f6f9fc",
            padding: "40px 20px",
        }}>
            <div style={{
                maxWidth: "600px",
                margin: "0 auto",
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
            }}>
                {/* Header */}
                <div style={{
                    background: "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)",
                    padding: "40px 20px",
                    textAlign: "center" as const,
                    color: "white",
                }}>
                    <h1 style={{ margin: 0, fontSize: "32px", fontWeight: "bold" }}>
                        Access Play
                    </h1>
                </div>

                {/* Body */}
                <div style={{ padding: "40px 30px" }}>
                    <h2 style={{ fontSize: "24px", color: "#1a1a1a", marginBottom: "20px" }}>
                        Password Reset Request
                    </h2>

                    <p style={{ fontSize: "16px", color: "#444", lineHeight: "1.6", marginBottom: "20px" }}>
                        Hi <strong>{username}</strong>,
                    </p>

                    <p style={{ fontSize: "16px", color: "#444", lineHeight: "1.6", marginBottom: "30px" }}>
                        We received a request to reset your Access Play password. Click the button below to create a new one:
                    </p>

                    {/* Button */}
                    <div style={{ textAlign: "center" as const, margin: "40px 0" }}>
                        <a
                            href={resetLink}
                            style={{
                                backgroundColor: "#7c3aed",
                                color: "white",
                                fontSize: "18px",
                                fontWeight: "bold",
                                textDecoration: "none",
                                padding: "16px 40px",
                                borderRadius: "50px",
                                display: "inline-block",
                                boxShadow: "0 4px 15px rgba(124, 58, 237, 0.4)",
                            }}
                        >
                            Reset Your Password
                        </a>
                    </div>

                    <p style={{ fontSize: "14px", color: "#888", lineHeight: "1.6" }}>
                        This link will expire in <strong>15 minutes</strong> for your security.
                    </p>

                    <p style={{ fontSize: "14px", color: "#888", lineHeight: "1.6", marginTop: "20px" }}>
                        If you didn’t request this, you can safely ignore this email.
                    </p>
                </div>

                {/* Footer */}
                <div style={{
                    backgroundColor: "#f8f9fa",
                    padding: "20px",
                    textAlign: "center" as const,
                    fontSize: "12px",
                    color: "#999",
                }}>
                    <p style={{ margin: "8px 0" }}>
                        © 2025 Access Play. All rights reserved.
                    </p>
                    <p style={{ margin: "8px 0" }}>
                        If you’re having trouble clicking the button, copy and paste this link:
                        <br />
                        <a href={resetLink} style={{ color: "#7c3aed", wordBreak: "break-all" as const }}>
                            {resetLink}
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}