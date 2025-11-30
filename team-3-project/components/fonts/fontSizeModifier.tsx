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

const ColorPicker = ({ open, onClose, onSelect, page = "Normal", activeGroup }: ColorPickerProps) => {
  const pages: Page[] = ["Dark", "Normal", "Light"];
  const [currentPage, setCurrentPage] = useState<Page>(page);
  if (!open) return null;

  const getIndexForPage = (page: Page) => (page === "Dark" ? 1 : page === "Normal" ? 2 : 3);
  const handlePrev = () => setCurrentPage(pages[(pages.indexOf(currentPage) + pages.length - 1) % pages.length]);
  const handleNext = () => setCurrentPage(pages[(pages.indexOf(currentPage) + 1) % pages.length]);
  const showArrows = activeGroup === "Logo left" || activeGroup === "Logo right" || activeGroup === "Button";

  // Create the palette conditionally
  const colorEntries = showArrows
    ? { ...colors, White: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"], Black: ["#000000", "#000000", "#000000", "#000000"] }
    : colors;

  return (
    <div className={styles.pickerOverlay} onClick={onClose}>
      <div className={styles.pickerContainer} onClick={e => e.stopPropagation()}>
        <div className={styles.pageHeader}>
          {showArrows && <button onClick={handlePrev}>&lt;</button>}
          <h3>{currentPage}</h3>
          {showArrows && <button onClick={handleNext}>&gt;</button>}
        </div>
        <div className={styles.swatchGrid}>
          {Object.entries(colorEntries).map(([name, paletteColors]) => {
            const index = getIndexForPage(currentPage);
            return (
              <button
                key={name}
                className={styles.swatch}
                style={{
                  background: `linear-gradient(135deg, ${paletteColors[index]}, color-mix(in srgb, white 30%, ${paletteColors[index]}))`,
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

const ORIGINAL_FONT_SIZES: Record<string, number> = {
  "--font-size-extra-large": 48,
  "--font-size-hero-title": 36,
  "--font-size-hero-text": 20,
  "--font-size-title": 26,
  "--font-size-text": 16,
  "--font-size-description": 12,
};

const FONT_LIST = [
  "Arial",
  "Helvetica",
  "Times New Roman",
  "Courier New",
  "Verdana",
  "Georgia",
  "Palatino",
  "Garamond",
  "Bookman",
  "Comic Sans MS",
  "Trebuchet MS",
  "Impact",
  "Lucida Console",
  "Tahoma",
  "Candara",
  "Century Gothic",
  "Futura",
  "Chiller",
  "Goudy Stout",
  "Herculanum",
];

export default function FontColorPopup({ onClose }: { onClose: () => void }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(100);
  const [currentPage, setCurrentPage] = useState<Page>("Normal");
  const [fontFamily, setFontFamily] = useState<string>(FONT_LIST[0]);
  const [isBold, setIsBold] = useState(false);

  const applyFontSizes = (scalePercent: number) => {
    Object.entries(ORIGINAL_FONT_SIZES).forEach(([cssVar, base]) => {
      const newSize = Math.round(base * (scalePercent / 100));
      document.documentElement.style.setProperty(cssVar, `${newSize}px`);
    });
  };

  const updateGlobalStyles = () => {
    const colorsState = JSON.parse(localStorage.getItem("colors") || "{}");
    const styles = {
      fontSize,
      fontFamily,
      colors: colorsState,
    };
    document.documentElement.style.setProperty("--styles", JSON.stringify(styles));
  };

  const handleFontSizeChange = (size: number) => {
    const rounded = Math.round(size / 5) * 5;
    setFontSize(rounded);
    applyFontSizes(rounded);
    localStorage.setItem("fontSize", rounded.toString());
    updateGlobalStyles();
  };

  const handleFontFamilyChange = (font: string) => {
    setFontFamily(font);
    document.documentElement.style.setProperty("--font-sans", font);
    localStorage.setItem("fontFamily", font);
    updateGlobalStyles();
  };

  const handleBoldChange = (checked: boolean) => {
    setIsBold(checked);
    document.documentElement.style.setProperty("--font-weight", checked ? "700" : "400");
    localStorage.setItem("isBold", checked ? "1" : "0");
    updateGlobalStyles();
  };
  
  const getColorIndex = (cssVar: string, page: Page) => {
    if (cssVar.includes("-text")) return 0;
    if (cssVar.includes("-dark")) return 1;
    if (cssVar.includes("-faded")) return 4;
    if (cssVar.includes("-light")) return 3;
    return page === "Dark" ? 1 : page === "Normal" ? 2 : 3;
  };

  const getBrightness = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) / 1000;
  };

  const getContrastingTextColor = (hex: string) => (getBrightness(hex) > 128 ? "#000000" : "#ffffff");

  useEffect(() => {
    const savedFontSize = parseInt(localStorage.getItem("fontSize") || "100", 10);
    setFontSize(savedFontSize);
    applyFontSizes(savedFontSize);

    const savedFontFamily = localStorage.getItem("fontFamily");
    if (savedFontFamily) {
      setFontFamily(savedFontFamily);
      document.documentElement.style.setProperty("--font-sans", savedFontFamily);
    }

    const savedColors: Record<string, SavedColor | string[]> = JSON.parse(localStorage.getItem("colors") || "{}");
    Object.entries(savedColors).forEach(([group, value]) => {
      let paletteArray: string[];
      let page: Page = "Normal";
      if (typeof value === "object" && value !== null && "palette" in value) {
        paletteArray = (value as SavedColor).palette;
        page = (value as SavedColor).page;
      } else {
        paletteArray = value as string[];
      }
      const vars = colorGroups[group];
      if (vars) {
        vars.forEach(cssVar => {
          const index = getColorIndex(cssVar, page);
          const color = paletteArray[index];
          document.documentElement.style.setProperty(cssVar, color);
          if (cssVar === "--button") {
            const textColor = getContrastingTextColor(color);
            document.documentElement.style.setProperty("--button-text", textColor);
          }
        });
      }
    });

    updateGlobalStyles();
  }, []);

  const openPicker = (group: string) => {
    const savedColors: Record<string, SavedColor | string[]> = JSON.parse(localStorage.getItem("colors") || "{}");
    let page: Page = "Normal";
    if (savedColors[group] && "page" in savedColors[group]) page = (savedColors[group] as SavedColor).page;
    setActiveGroup(group);
    setCurrentPage(page);
    setPickerOpen(true);
  };

  const applyColor = (palette: string[], page: Page = "Normal") => {
    if (!activeGroup) return;
    const vars = colorGroups[activeGroup];
    vars.forEach(cssVar => {
      const index = getColorIndex(cssVar, page);
      const color = palette[index];
      document.documentElement.style.setProperty(cssVar, color);
      if (cssVar === "--button") {
        const textColor = getContrastingTextColor(color);
        document.documentElement.style.setProperty("--button-text", textColor);
      }
      if (activeGroup === "Logo left" || activeGroup === "Logo right") {
        const left = getComputedStyle(document.documentElement)
          .getPropertyValue("--logo-left")
          .trim();
    
        const right = getComputedStyle(document.documentElement)
          .getPropertyValue("--logo-right")
          .trim();
    
        if (left && right) {
          const brightLeft = getBrightness(left);
          const brightRight = getBrightness(right);
          const avg = (brightLeft + brightRight) / 2;
          const titleColor = avg < 90 ? "#ffffff" : "#000000";
          document.documentElement.style.setProperty("--title", titleColor);
        }
      }    
    });
    const savedColors: Record<string, SavedColor> = JSON.parse(localStorage.getItem("colors") || "{}");
    savedColors[activeGroup] = { palette, page };
    localStorage.setItem("colors", JSON.stringify(savedColors));
    updateGlobalStyles();
  };

  const resetAllToDefault = () => {
    Object.keys(colorGroups).forEach(group => colorGroups[group].forEach(cssVar => document.documentElement.style.removeProperty(cssVar)));
    localStorage.removeItem("colors");
    updateGlobalStyles();
  };

  const resetGroupToDefault = (group: string) => {
    colorGroups[group].forEach(cssVar => document.documentElement.style.removeProperty(cssVar));
    const savedColors: Record<string, SavedColor> = JSON.parse(localStorage.getItem("colors") || "{}");
    delete savedColors[group];
    localStorage.setItem("colors", JSON.stringify(savedColors));
    updateGlobalStyles();
  };

  // Close popup on ESC key
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  useEffect(() => {
    const savedBold = localStorage.getItem("isBold") === "1";
    setIsBold(savedBold);
    document.documentElement.style.setProperty("--font-weight", savedBold ? "700" : "400");
  }, []);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.container} onClick={e => e.stopPropagation()}>
        <h1 className={styles.title}>Accessibility Settings</h1>

        <div className={styles.fontSizeContainer}>
          <p className={styles.fontSizeLabel}>Font Size: {fontSize}%</p>
          <input
            type="range"
            min={50}
            max={150}
            step={5}
            value={fontSize}
            onChange={e => handleFontSizeChange(parseInt(e.target.value))}
            className={styles.rangeInput}
          />
        </div>

        <div className={styles.fontFamilyContainer}>
          <label htmlFor="fontFamilySelect">Font:</label>
          <select
            id="fontFamilySelect"
            value={fontFamily}
            onChange={e => handleFontFamilyChange(e.target.value)}
            className={styles.fontDropdown}
          >
            {FONT_LIST.map(f => (
              <option key={f} value={f} style={{ fontFamily: f }}>
                {f}
              </option>
            ))}
          </select>

          {/* Bold toggle checkbox */}
          <label className={styles.boldCheckbox}>
            <input
              type="checkbox"
              checked={isBold}
              onChange={e => handleBoldChange(e.target.checked)}
            />
            Bold
          </label>
        </div>

        <div className={styles.colorGroups}>
          {Object.keys(colorGroups).map(group => (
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