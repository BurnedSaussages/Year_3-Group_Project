"use client";

import { useEffect } from "react";
import { colorGroups } from "@/components/fonts/colors";

interface ColorValue {
  palette?: string[];
  page?: "Dark" | "Normal" | string;
  [key: string]: any;
}

export default function ApplyStyles() {
  useEffect(() => {
    try {
      // Base font sizes
      const ORIGINALS: Record<string, number> = {
        "--font-size-extra-large": 48,
        "--font-size-hero-title": 36,
        "--font-size-hero-text": 20,
        "--font-size-title": 26,
        "--font-size-text": 16,
        "--font-size-description": 12,
      };

      // Font size scaling
      const savedFontSize = parseInt(localStorage.getItem("fontSize") || "100", 10);
      const scale = savedFontSize / 100;

      Object.entries(ORIGINALS).forEach(([varName, base]) => {
        document.documentElement.style.setProperty(varName, Math.round(base * scale) + "px");
      });

      // Font family
      const savedFontFamily = localStorage.getItem("fontFamily") || "Arial";
      document.documentElement.style.setProperty("--font-sans", savedFontFamily);

      // Colors
      const savedColors: Record<string, ColorValue> = JSON.parse(
        localStorage.getItem("colors") || "{}"
      );

      // Utility functions
      function getBrightness(hex: string) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return (r * 299 + g * 587 + b * 114) / 1000;
      }

      function recalcTitleColor() {
        const left = getComputedStyle(document.documentElement)
          .getPropertyValue("--logo-left")
          .trim();
        const right = getComputedStyle(document.documentElement)
          .getPropertyValue("--logo-right")
          .trim();
      
        if (!left || !right) return;
      
        const avg = (getBrightness(left) + getBrightness(right)) / 2;
        const titleColor = avg < 90 ? "#FFFFFF" : "#000000";
      
        document.documentElement.style.setProperty("--title", titleColor);
      }
      
      function getContrastingTextColor(hex: string) {
        return getBrightness(hex) > 128 ? "#000000" : "#ffffff";
      }

      Object.entries(savedColors).forEach(([group, value]: [string, ColorValue]) => {
        const palette = value.palette || [];
        const page = value.page || "Normal";
        const vars = colorGroups[group];
        if (!vars) return;

        vars.forEach((cssVar: string) => {
          let color = "#000000";

          if (cssVar.includes("-text")) color = palette[0] ?? "#000000";
          else if (cssVar.includes("-dark")) color = palette[1] ?? "#000000";
          else if (cssVar.includes("-light")) color = palette[3] ?? "#ffffff";
          else if (cssVar.includes("-faded")) color = palette[4] ?? "#cccccc";
          else color =
            page === "Dark" ? palette[1] ?? "#000000" : page === "Normal" ? palette[2] ?? "#000000" : palette[3] ?? "#ffffff";

          document.documentElement.style.setProperty(cssVar, color);

          // Special case for button text
          if (cssVar === "--button") {
            document.documentElement.style.setProperty("--button-text", getContrastingTextColor(color));
          }
        });
      });
      recalcTitleColor();

      // Save all styles in --styles for debugging or future use
      const allStyles = {
        fontSize: savedFontSize,
        fontFamily: savedFontFamily,
        colors: savedColors,
      };
      document.documentElement.style.setProperty("--styles", JSON.stringify(allStyles));
    } catch (e) {
      console.error("Failed to apply saved styles", e);
    }
  }, []);

  return null; // This component doesn't render anything
}
