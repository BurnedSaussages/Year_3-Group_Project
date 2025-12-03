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


// app/layout.tsx
import "./globals.css";
import HeaderAccount from "../components/header";
import { verifyToken } from "./lib/auth";
import { cookies } from "next/headers";
import { getUserById } from "./lib/data";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await(cookies());
  const token = cookieStore.get("token")?.value;
  const user: { role: string, profile_picture: string | undefined } = { role: "GUEST", profile_picture: "default.png" };
  if(token) {
    const payload = verifyToken(token);
    const id = payload.userId;
    const userRecord = await getUserById(id);
    if (userRecord) {user.profile_picture = userRecord.profile_picture; user.role = userRecord.role};
  }

  if (user.profile_picture === "") { user.profile_picture = undefined; }

  return (
    <html lang="en" style={{ backgroundColor: "#FFFFFF" }}>
      <body>
        <HeaderAccount role={user.role || ''} profilePicture={user.profile_picture} />
        <main>{children}</main>
      </body>
    </html>
  );
}
