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

import HeaderAccount from "../components/header";
import { colorGroups } from "@/components/fonts/colors";
import "@/app/globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const setInitialStyles = `
    (function() {
      try {
        const savedFontSize = localStorage.getItem('fontSize');
        if(savedFontSize) document.documentElement.style.fontSize = savedFontSize + '%';

        const savedColors = JSON.parse(localStorage.getItem('colors') || '{}');
        const colorGroups = ${JSON.stringify(colorGroups)};
        Object.entries(savedColors).forEach(([group, palette]) => {
          const vars = colorGroups[group];
          if(vars) vars.forEach((v,i) => document.documentElement.style.setProperty(v, palette[i]));
        });
      } catch(e){}
    })();
  `;

  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: setInitialStyles }} />
      </head>
      <body>
        <HeaderAccount />
        <main>{children}</main>
      </body>
    </html>
  );
}
