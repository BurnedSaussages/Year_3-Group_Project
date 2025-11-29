"use client";
import { useState, useEffect } from "react";
import styles from "@/styles/font.module.css";
import { colorGroups, colors } from "./colors";

type Page = "Dark" | "Normal" | "Light";

interface SavedColor {
  palette: string[];
  page: Page;
}

interface ColorPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (palette: string[], page: Page) => void;
  page?: Page;
  activeGroup?: string | null;
}

const ColorPicker = ({
  open,
  onClose,
  onSelect,
  page = "Normal",
  activeGroup,
}: ColorPickerProps) => {
  const pages: Page[] = ["Dark", "Normal", "Light"];
  const [currentPage, setCurrentPage] = useState<Page>(page);

  if (!open) return null;

  const getIndexForPage = (page: Page) => (page === "Dark" ? 1 : page === "Normal" ? 2 : 3);
  const handlePrev = () => setCurrentPage(pages[(pages.indexOf(currentPage) + pages.length - 1) % pages.length]);
  const handleNext = () => setCurrentPage(pages[(pages.indexOf(currentPage) + 1) % pages.length]);

  // Only show arrows if editing logos or button
  const showArrows = activeGroup === "Logo left" || activeGroup === "Logo right" || activeGroup === "Button";

  return (
    <div className={styles.pickerOverlay}>
      <div className={styles.pickerContainer}>
        <div className={styles.pageHeader}>
          {showArrows && <button onClick={handlePrev}>&lt;</button>}
          <h3>{currentPage}</h3>
          {showArrows && <button onClick={handleNext}>&gt;</button>}
        </div>

        <div className={styles.swatchGrid}>
          {Object.entries(colors).map(([name, paletteColors]) => {
            const colorIndex = getIndexForPage(currentPage);
            return (
              <button
                key={name}
                className={styles.swatch}
                style={{
                  background: `linear-gradient(135deg, ${paletteColors[colorIndex]}, color-mix(in srgb, white 30%, ${paletteColors[colorIndex]}))`,
                }}
                onClick={() => {
                  onSelect(paletteColors, currentPage);
                  onClose();
                }}
              />
            );
          })}
        </div>

        <button onClick={onClose} className={styles.closeButton}>
          Close
        </button>
      </div>
    </div>
  );
};

export default function FontColorPopup({ onClose }: { onClose: () => void }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [activePalette, setActivePalette] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<Page>("Normal");
  const [fontSize, setFontSize] = useState(100);

  // Helper to get palette index for a CSS variable
  const getColorIndex = (cssVar: string, page: Page) => {
    if (cssVar.includes("-text")) return 0;
    if (cssVar.includes("-dark")) return 1;
    if (cssVar.includes("-faded")) return 4;
    if (cssVar.includes("-light")) return 3;
    // normal/mid
    return page === "Dark" ? 1 : page === "Normal" ? 2 : 3;
  };
  
  const getBrightness = (hex: string) => {
    // Convert hex to RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    // Standard perceived brightness formula
    return (r * 299 + g * 587 + b * 114) / 1000;
  };
  
  const getContrastingTextColor = (hex: string) => {
    console.log(getBrightness(hex))
    return getBrightness(hex) > 128 ? "#000000" : "#ffffff";
  };
  
  useEffect(() => {
    // Load font size
    const savedFontSize = localStorage.getItem("fontSize");
    if (savedFontSize) {
      const size = Math.round(parseInt(savedFontSize) / 5) * 5;
      setFontSize(size);
      document.documentElement.style.fontSize = `${size}%`;
    }

    // Load saved colors
    const savedColors: Record<string, SavedColor | string[]> = JSON.parse(localStorage.getItem("colors") || "{}");

    Object.entries(savedColors).forEach(([group, value]) => {
      let paletteArray: string[];
      let page: Page = "Normal";

      if (typeof value === "object" && value !== null && "palette" in value && "page" in value) {
        paletteArray = (value as SavedColor).palette;
        page = (value as SavedColor).page;
      } else {
        paletteArray = value as string[];
      }

      const vars = colorGroups[group];
      if (vars && Array.isArray(paletteArray)) {
        vars.forEach((cssVar) => {
          const index = getColorIndex(cssVar, page);
          document.documentElement.style.setProperty(cssVar, paletteArray[index]);
        });
      }
    });
  }, []);

  const openPicker = (group: string) => {
    const savedColors: Record<string, SavedColor | string[]> = JSON.parse(localStorage.getItem("colors") || "{}");
    let palette: string[] = Object.values(colors)[0];
    let page: Page = "Normal";

    const value = savedColors[group];
    if (value && typeof value === "object" && "palette" in value && "page" in value) {
      palette = (value as SavedColor).palette;
      page = (value as SavedColor).page;
    } else if (Array.isArray(value)) {
      palette = value;
    }

    setActiveGroup(group);
    setActivePalette(palette);
    setCurrentPage(page);
    setPickerOpen(true);
  };

  const applyColor = (palette: string[], page: Page = "Normal") => {
    if (!activeGroup) return;
    const vars = colorGroups[activeGroup];
  
    vars.forEach((cssVar) => {
      const index = getColorIndex(cssVar, page);
      const color = palette[index];
      document.documentElement.style.setProperty(cssVar, color);
  
      // If it's the button background, also set the button text color
      if (cssVar === "--button") {
        const textColor = getContrastingTextColor(color);
        document.documentElement.style.setProperty("--button-text", textColor);
      }
    });
  
    const savedColors: Record<string, SavedColor> = JSON.parse(localStorage.getItem("colors") || "{}");
    savedColors[activeGroup] = { palette, page };
    localStorage.setItem("colors", JSON.stringify(savedColors));
  };
  

  const resetAllToDefault = () => {
    Object.keys(colorGroups).forEach((group) => {
      colorGroups[group].forEach((cssVar) => {
        document.documentElement.style.removeProperty(cssVar);
      });
    });
    localStorage.removeItem("colors");
  };

  const resetGroupToDefault = (group: string) => {
    colorGroups[group].forEach((cssVar) => document.documentElement.style.removeProperty(cssVar));
    const savedColors: Record<string, SavedColor> = JSON.parse(localStorage.getItem("colors") || "{}");
    delete savedColors[group];
    localStorage.setItem("colors", JSON.stringify(savedColors));
  };

  const handleFontSizeChange = (size: number) => {
    const rounded = Math.round(size / 5) * 5;
    setFontSize(rounded);
    document.documentElement.style.fontSize = `${rounded}%`;
    localStorage.setItem("fontSize", rounded.toString());
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.container}>
        <h1 className={styles.title}>Accessibility Settings</h1>

        <div className={styles.fontSizeContainer}>
          <p className={styles.fontSizeLabel}>Font Size: {fontSize}%</p>
          <input
            type="range"
            min={50}
            max={200}
            step={5}
            value={fontSize}
            onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
            className={styles.rangeInput}
          />
        </div>

        <div className={styles.colorGroups}>
          {Object.keys(colorGroups).map((group) => (
            <div key={group} className={styles.groupRow}>
              <span>{group}</span>
              <button className={styles.defaultColorButton} onClick={() => resetGroupToDefault(group)}>
                Default
              </button>
              <button
                className={styles.colorButton}
                style={{
                  background: `linear-gradient(135deg, var(${colorGroups[group][0]}), color-mix(in srgb, white 30%, var(${colorGroups[group][0]})))`,
                }}
                onClick={() => openPicker(group)}
              />
            </div>
          ))}
        </div>

        <div className={styles.bottomButtons}>
          <button className={styles.defaultAllButton} onClick={resetAllToDefault}>
            Default All
          </button>
          <button className={styles.closeMainButton} onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <ColorPicker
        open={pickerOpen}
        page={currentPage}
        activeGroup={activeGroup}
        onClose={() => setPickerOpen(false)}
        onSelect={applyColor}
      />
    </div>
  );
}
