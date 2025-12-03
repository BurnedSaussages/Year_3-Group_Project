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

import HeaderAccount from "../components/header";
import { colorGroups } from "@/components/fonts/colors";
import ApplyStyles from "./ApplyStyles";
import { verifyToken } from "./lib/auth";
import { getUserById } from "./lib/data";
import { cookies } from "next/headers";
import GamepadIcon from "@/components/icons/gamepadIcon";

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

  const setInitialStyles = `
  (function () {
    try {
      const ORIGINALS = {
        "--font-size-extra-large": 48,
        "--font-size-hero-title": 36,
        "--font-size-hero-text": 20,
        "--font-size-title": 26,
        "--font-size-text": 16,
        "--font-size-description": 12
      };
  
      // Font size
      const savedFontSize = parseInt(localStorage.getItem("fontSize") || "100", 10);
      const scale = savedFontSize / 100;
      Object.entries(ORIGINALS).forEach(([varName, base]) => {
        document.documentElement.style.setProperty(varName, Math.round(base * scale) + "px");
      });
  
      // Font family
      const savedFontFamily = localStorage.getItem("fontFamily") || "Arial";
      document.documentElement.style.setProperty("--font-sans", savedFontFamily);
  
      // Colors — read directly from localStorage.colors
      const savedColors = JSON.parse(localStorage.getItem("colors") || "{}");
      const colorGroups = ${JSON.stringify(colorGroups)};
  
      function getBrightness(hex) {
        const r = parseInt(hex.slice(1,3),16);
        const g = parseInt(hex.slice(3,5),16);
        const b = parseInt(hex.slice(5,7),16);
        return (r*299 + g*587 + b*114)/1000;
      }
  
      function getContrastingTextColor(hex) {
        return getBrightness(hex) > 128 ? "#000000" : "#ffffff";
      }
  
      Object.entries(savedColors).forEach(([group, value]) => {
        const palette = value.palette || value;
        const page = value.page || "Normal";
        const vars = colorGroups[group];
        if (!vars) return;
  
        vars.forEach(cssVar => {
          let color;
          if (cssVar.includes("-text")) color = palette[0];
          else if (cssVar.includes("-dark")) color = palette[1];
          else if (cssVar.includes("-light")) color = palette[3];
          else if (cssVar.includes("-faded")) color = palette[4];
          else color = page === "Dark" ? palette[1] : page === "Normal" ? palette[2] : palette[3];
  
          document.documentElement.style.setProperty(cssVar, color);
  
          if (cssVar === "--button") {
            document.documentElement.style.setProperty("--button-text", getContrastingTextColor(color));
          }
          const logoLeft = getComputedStyle(document.documentElement).getPropertyValue("--logo-left").trim();
          const logoRight = getComputedStyle(document.documentElement).getPropertyValue("--logo-right").trim();
          if (logoLeft && logoRight) {
            const avgBrightness = (getBrightness(logoLeft) + getBrightness(logoRight)) / 2;
            document.documentElement.style.setProperty("--title", avgBrightness < 90 ? "#ffffff" : "#000000");
          }
        });
      });
  
      // Store all styles in --styles
      const allStyles = {
        fontSize: savedFontSize,
        fontFamily: savedFontFamily,
        colors: savedColors
      };
      document.documentElement.style.setProperty("--styles", JSON.stringify(allStyles));
  
    } catch(e) {
      console.error("Failed to apply saved styles", e);
    }
  })();
  `;
  return (
    <html lang="en">
      <head>
        {/* <script dangerouslySetInnerHTML={{ __html: setInitialStyles }} /> */}
      </head>
      <body>
        <ApplyStyles />
        <HeaderAccount role={user?.role || ''} profilePicture={user?.profile_picture} />
        <main>{children}</main>
      </body>
      <footer className="bg-gray-900 text-white py-12 px-8 mt-auto">
                    <div className="max-w-6xl mx-auto text-center">
                        <div className="flex items-center justify-center mb-6">
                            <GamepadIcon className="w-10 h-10 mr-3" aria-hidden="true" />
                            <span className="text-2xl font-bold">Access Play</span>
                        </div>
                        <p className="text-gray-400">© 2025 Access Play. Made with love for inclusive gaming.</p>
                    </div>
                </footer>

    </html>
  );
}