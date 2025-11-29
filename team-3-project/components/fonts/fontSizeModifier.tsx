"use client";
import { useState, useEffect } from "react";
import styles from "@/styles/font.module.css";
import { colorGroups, colors } from "./colors";

interface ColorPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (palette: string[]) => void;
}

const ColorPicker = ({ open, onClose, onSelect }: ColorPickerProps) => {
  if (!open) return null;

  return (
    <div className={styles.pickerOverlay}>
      <div className={styles.pickerContainer}>
        <h2 className={styles.pickerTitle}>Choose a Color</h2>
        <div className={styles.swatchGrid}>
          {Object.entries(colors).map(([name, palette]) => (
            <button
              key={name}
              className={styles.swatch}
              style={{
                background: `linear-gradient( 135deg, ${palette[0]}, color-mix(in srgb, white 30%, ${palette[0]}))`,
              }}
              onClick={() => {
                onSelect(palette);
                onClose();
              }}
            />
          ))}
        </div>
        <button onClick={onClose} className={styles.closeButton}>
          Close
        </button>
      </div>
    </div>
  );
};

// Helper function to darken a hex color
const darkenHex = (hex: string, amount: number) => {
  let c = hex.replace("#", "");
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  const num = parseInt(c, 16);
  let r = Math.max(0, ((num >> 16) & 0xff) - amount);
  let g = Math.max(0, ((num >> 8) & 0xff) - amount);
  let b = Math.max(0, (num & 0xff) - amount);
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, "0")}`;
};

export default function FontColorPopup({ onClose }: { onClose: () => void }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(100);

  useEffect(() => {
    // Load saved font size
    const savedFontSize = localStorage.getItem("fontSize");
    if (savedFontSize) {
      const size = Math.round(parseInt(savedFontSize) / 5) * 5;
      setFontSize(size);
      document.documentElement.style.fontSize = `${size}%`;
    }

    // Load saved colors
    const savedColors = JSON.parse(localStorage.getItem("colors") || "{}");
    Object.entries(savedColors).forEach(([group, palette]) => {
      const vars = colorGroups[group];
      if (vars && Array.isArray(palette)) {
        vars.forEach((cssVar, i) => {
          if (palette[i]) document.documentElement.style.setProperty(cssVar, palette[i]);
        });
      }
    });
  }, []);

  const openPicker = (group: string) => {
    setActiveGroup(group);
    setPickerOpen(true);
  };

  const applyColor = (palette: string[]) => {
    if (!activeGroup) return;
    const vars = colorGroups[activeGroup];

    vars.forEach((cssVar, i) => {
      if (palette[i]) document.documentElement.style.setProperty(cssVar, palette[i]);
    });

    const savedColors = JSON.parse(localStorage.getItem("colors") || "{}");
    savedColors[activeGroup] = palette;
    localStorage.setItem("colors", JSON.stringify(savedColors));
  };

  const resetGroupToDefault = (group: string) => {
    const vars = colorGroups[group];
    vars.forEach((cssVar) => {
      document.documentElement.style.removeProperty(cssVar);
    });
    const savedColors = JSON.parse(localStorage.getItem("colors") || "{}");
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
              <button
                className={styles.defaultColorButton}
                onClick={() => resetGroupToDefault(group)}
              >
                Default
              </button>
              <button
                className={styles.colorButton}
                style={{
                  background: `linear-gradient( 135deg, var(${colorGroups[group][0]}), color-mix(in srgb, white 30%, var(${colorGroups[group][0]})))`,
                }}
                onClick={() => openPicker(group)}
                onMouseEnter={(e) => {
                  const btn = e.currentTarget;
                  const color = getComputedStyle(document.documentElement).getPropertyValue(colorGroups[group][0]).trim();
                  btn.style.backgroundColor = darkenHex(color, 30);
                }}
                onMouseLeave={(e) => {
                  const btn = e.currentTarget;
                  btn.style.backgroundColor = `linear-gradient( 135deg, var(${colorGroups[group][0]}), color-mix(in srgb, white 30%, var(${colorGroups[group][0]})))`;
                }}
              />
            </div>
          ))}
        </div>

        <button onClick={onClose} className={styles.closeMainButton}>
          Close
        </button>
      </div>

      <ColorPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={applyColor}
      />
    </div>
  );
}
