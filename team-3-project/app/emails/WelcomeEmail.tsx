// app/emails/WelcomeEmail.tsx
// This file defines a fully typed, reusable welcome email using react-email + Resend
// Designed for excellent deliverability and beautiful rendering across all email clients

import {
    Html,
    Head,
    Preview,
    Body,
    Container,
    Heading,
    Text,
    Button,
    Hr,
    Section,
} from "@react-email/components";
import * as React from "react";

// Props interface — makes the component reusable and type-safe
interface WelcomeEmailProps {
    username: string; // User's name or username to personalize the email
}

// Main email component
const WelcomeEmail = ({ username = "there" }: WelcomeEmailProps) => {
    // Fallback to production URL if env var isn't set (useful for previews & local dev)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://accessplay.app";

    return (
        <Html lang="en">
            {/* Metadata */}
            <Head>
                {/* Subject line shown in inbox — keep it short and compelling */}
                <title>Welcome to Access Play!</title>
            </Head>

            {/* This text appears in the email preview pane (e.g., Gmail, Outlook) */}
            <Preview>Welcome to Access Play, {username}! Your account is ready.</Preview>

            {/* Main email body */}
            <Body style={main}>
                <Container style={container}>
                    {/* Logo / Brand Header */}
                    <Section style={{ padding: "40px 0 32px", textAlign: "center" } as const}>
                        <Heading as="h1" style={logo}>
                            Access Play
                        </Heading>
                    </Section>

                    {/* Visual separator */}
                    <Hr style={divider} />

                    {/* Core welcome message */}
                    <Section style={{ padding: "0 32px 40px" } as const}>
                        {/* Personalized greeting with purple accent color */}
                        <Heading as="h2" style={h2}>
                            Welcome to Access Play,{" "}
                            <span style={{ color: "#7c3aed" }}>{username}</span>!
                        </Heading>

                        {/* Introduction paragraph */}
                        <Text style={paragraph}>
                            Your account has been successfully created. We're thrilled to have you join our
                            inclusive gaming community!
                        </Text>

                        {/* Value proposition — highlight accessibility features */}
                        <Text style={paragraph}>
                            Discover thousands of <strong>accessible games</strong> designed for players of all
                            abilities — with features like colorblind modes, subtitles, remappable controls,
                            one-handed play, and more.
                        </Text>

                        {/* Final encouragement */}
                        <Text style={paragraph}>Jump in and start exploring today!</Text>

                        {/* Primary Call-to-Action Button */}
                        <Section style={{ textAlign: "center", margin: "48px 0 32px" } as const}>
                            <Button
                                href={`${appUrl}/dashboard`} // Direct link to user's dashboard
                                style={{
                                    padding: "16px 40px",
                                    backgroundColor: "#7c3aed", // Brand purple
                                    borderRadius: "50px",
                                    color: "#ffffff",
                                    fontSize: "18px",
                                    fontWeight: "bold" as const,
                                    textDecoration: "none",
                                    textAlign: "center",
                                    display: "inline-block",
                                    boxShadow: "0 8px 25px rgba(124, 58, 237, 0.35)", // Subtle glow effect
                                } as React.CSSProperties}
                            >
                                Explore Games Now
                            </Button>
                        </Section>

                        {/* Supporting text for the CTA */}
                        <Text style={smallText}>
                            This link takes you straight to your personalized dashboard.
                        </Text>
                    </Section>

                    {/* Divider before footer */}
                    <Hr style={divider} />

                    {/* Footer */}
                    <Section style={{ padding: "32px", textAlign: "center" } as const}>
                        <Text style={footer}>
                            © {new Date().getFullYear()} Access Play. All rights reserved.
                            <br />
                            Made with love for inclusive gaming
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
};

/* ================ Global Styles ================ */
// These styles are inlined automatically by react-email for maximum compatibility

const main: React.CSSProperties = {
    backgroundColor: "#f8fafc", // Light gray background (like slate-100)
    fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    // System font stack = native look & faster loading
};

const container: React.CSSProperties = {
    margin: "0 auto",
    maxWidth: "600px", // Standard email width
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.1)", // Soft card-like elevation
    overflow: "hidden", // Ensures rounded corners clip content
};

const logo: React.CSSProperties = {
    fontSize: "36px",
    fontWeight: "bold",
    color: "#7c3aed", // Brand purple (violet-600)
    margin: 0,
    letterSpacing: "-1px", // Tighten letter spacing for modern logo feel
};

const h2: React.CSSProperties = {
    fontSize: "28px",
    fontWeight: 600,
    color: "#1e293b", // Dark gray (slate-800)
    lineHeight: 1.3,
    margin: "0 0 24px 0",
};

const paragraph: React.CSSProperties = {
    fontSize: "16px",
    lineHeight: 1.7, // Generous for readability
    color: "#475569", // Medium gray (slate-600)
    margin: "0 0 20px 0",
};

const smallText: React.CSSProperties = {
    fontSize: "14px",
    color: "#94a3b8", // Muted gray (slate-500)
    lineHeight: 1.6,
    textAlign: "center" as const,
    marginTop: "32px",
};

const divider: React.CSSProperties = {
    borderColor: "#e2e8f0", // Light gray border (slate-300)
    margin: "32px 0",
};

const footer: React.CSSProperties = {
    color: "#94a3b8",
    fontSize: "12px",
    lineHeight: 1.6,
};

/* ================ Preview Props ================ */
// Used when running `email preview` locally or viewing in Resend dashboard
// Shows a realistic preview without needing to send a real email
WelcomeEmail.PreviewProps = {
    username: "beta",
} satisfies WelcomeEmailProps;

// Default export — required for Resend + react-email integration
export default WelcomeEmail;