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
import "@/app/globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const setInitialStyles = `
    (function() {
      try {
        // Helper to calculate brightness and choose contrasting text color
        function getBrightness(hex) {
          const r = parseInt(hex.slice(1,3),16);
          const g = parseInt(hex.slice(3,5),16);
          const b = parseInt(hex.slice(5,7),16);
          return (r*299 + g*587 + b*114) / 1000;
        }
        function getContrastingTextColor(hex) {
          return getBrightness(hex) > 128 ? '#000000' : '#ffffff';
        }

        // Apply saved font size
        const savedFontSize = localStorage.getItem('fontSize');
        if (savedFontSize) {
          document.documentElement.style.fontSize = savedFontSize + '%';
        }

        // Apply saved colors
        const savedColors = JSON.parse(localStorage.getItem('colors') || '{}');
        const colorGroups = ${JSON.stringify(colorGroups)};

        Object.entries(savedColors).forEach(([group, value]) => {
          let palette;
          let page = "Normal";
          if (typeof value === "object" && value !== null && "palette" in value && "page" in value) {
            palette = value.palette;
            page = value.page;
          } else {
            palette = value;
          }

          const vars = colorGroups[group];
          if (vars && Array.isArray(palette)) {
            vars.forEach((cssVar) => {
              let color;
              if (cssVar.includes("-text")) color = palette[0];
              else if (cssVar.includes("-dark")) color = palette[1];
              else if (cssVar.includes("-light")) color = palette[3];
              else if (cssVar.includes("-faded")) color = palette[4];
              else color = page === "Dark" ? palette[1] : page === "Normal" ? palette[2] : palette[3];

              document.documentElement.style.setProperty(cssVar, color);

              // Auto-set --button-text for contrast if --button is set
              if (cssVar === '--button') {
                const textColor = getContrastingTextColor(color);
                document.documentElement.style.setProperty('--button-text', textColor);
              }
            });
          }
        });
      } catch(e) {
        console.error("Failed to apply saved styles", e);
      }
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
