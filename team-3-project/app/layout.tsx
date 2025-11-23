/**
 * @module app/layout
 * @name RootLayout
 * @description
 * Root layout component for Access Play application.
 * Provides global HTML structure, header navigation, and consistent styling.
 * Includes suppressHydrationWarning to safely handle client-side body modifications
 * (e.g. scroll locking, theme changes, modal overlays).
 */

import "./globals.css";
import "../styles/navbar.module.css";
import HeaderAccount from "@/components/header"; // Fixed path alias (recommended)

export const metadata = {
    title: "Access Play",
    description: "Your gateway to premium content and features",
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
        {/*
        suppressHydrationWarning={true} is safe and recommended here.
        It prevents React hydration mismatch warnings when:
        - Modals or sidebars lock scroll (overflow: hidden + padding-right)
        - Browser extensions modify <body>
        - Client-only themes or scripts alter body styles
      */}
        <body
            suppressHydrationWarning={true}
            className="min-h-screen bg-white antialiased"
            style={{ backgroundColor: "#FFFFFF" }} // You can keep this or move to CSS
        >
        <HeaderAccount />
        <main>{children}</main>
        </body>
        </html>
    );
}