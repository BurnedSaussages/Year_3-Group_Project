/**
 * @module app/layout
 * @name layout
 * @description
 * Root layout component for Access Play application.
 * Wraps pages with HTML structure, includes header navigation,
 * and ensures consistent styling for all pages.
 */

/**
 * RootLayout component.
 *
 * Provides the global HTML structure for the app, including:
 * - HTML and body tags with default language and styling
 * - Header navigation
 * - Main content placeholder for page children
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The page content to render inside the layout.
 *
 * @example
 * ```tsx
 * <RootLayout>
 *   <MainPage />
 * </RootLayout>
 * ```
 *
 * @returns {JSX.Element} The app layout with header and content.
 */


import "./globals.css";
import HeaderAccount from "../components/header";

import "../styles/navbar.module.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{backgroundColor:"#FFFFFF"}}>
      <body>
        <HeaderAccount />
        <main>{children}</main>
      </body>
    </html>
  );
}
