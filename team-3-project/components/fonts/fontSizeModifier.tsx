"use client";
import { useState, useEffect, useRef } from "react";
import styles from "@/styles/font.module.css";
import { FONT_LIST, ORIGINAL_FONT_SIZES, colorGroups, colors } from "./colors";
import FocusTrap from "focus-trap-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import Fuse from "fuse.js";

/**
 * Represents the available shade pages used when choosing a color palette.
 * 
 * - `"Dark"`   → uses index 1 of the palette  
 * - `"Normal"` → uses index 2 of the palette  
 * - `"Light"`  → uses index 3 of the palette  
 */
export type Page = "Dark" | "Normal" | "Light";

/**
 * Structure stored in localStorage representing a saved palette for a color group.
 */
interface SavedColor {
  palette: string[];
  page: Page;
}

/**
 * Props for the ColorPicker component.
 * 
 * The picker allows selecting a color palette (with different shade pages)
 * for a given UI "group" such as Button, Logo left, Logo right, etc.
 */
interface ColorPickerProps {
  open: boolean;
  onClose: () => void;

  /**
   * Called when a palette is selected.
   * @param palette The selected color palette.
   * @param page The shade page used when selecting.
   */
  onSelect: (palette: string[], page: Page) => void;

  /** Current shade page ("Dark" | "Normal" | "Light"). */
  page?: Page;

  /** The currently active color group being edited. */
  activeGroup?: string | null;
}

/**
 * A modal color picker UI which allows:
 * - switching between shade pages (Dark/Normal/Light)
 * - selecting a palette from the available predefined colors
 * - closing via outside click or Escape
 *
 * This component does not handle applying styles itself; it
 * receives callbacks so the parent component can apply them.
 */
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
  onPageChange
}: ColorPickerProps & { onPageChange: (p: Page) => void }) => {

  if (!open) return null;

  const pages: Page[] = ["Dark", "Normal", "Light"];
  const currentPage = page;

  const handlePrev = () => {
    const idx = pages.indexOf(currentPage);
    const newPage = pages[(idx - 1 + pages.length) % pages.length];
    onPageChange(newPage);
  };

  const handleNext = () => {
    const idx = pages.indexOf(currentPage);
    const newPage = pages[(idx + 1) % pages.length];
    onPageChange(newPage);
  };

  const showArrows =
    activeGroup === "Logo gradient left" ||
    activeGroup === "Logo gradient right" ||
    activeGroup === "Buttons";

  const colorEntries = showArrows
    ? {
        ...colors,
        White: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"],
        Black: ["#000000", "#000000", "#000000", "#000000"]
      }
    : colors;

  const getIndexForPage = (page: Page) =>
    page === "Dark" ? 1 : page === "Normal" ? 2 : 3;

  return (
    <FocusTrap>
      <div className={styles.pickerOverlay} onClick={onClose}>
        <div
          className={styles.pickerContainer}
          onClick={e => e.stopPropagation()}
        >
          <div className={styles.pageHeader}>
            {showArrows && (
              <button onClick={handlePrev} aria-label="Previous shade">
                &lt;
              </button>
            )}

            <h3 tabIndex={0}>{currentPage}</h3>

            {showArrows && (
              <button onClick={handleNext} aria-label="Next shade">
                &gt;
              </button>
            )}
          </div>

          <div className={styles.swatchGrid}> 
            {Object.entries(colorEntries).map(([name, palette]) => {
              const colorIndex = getIndexForPage(currentPage);
              const color = palette[colorIndex];

              let mixColor = "white"; 

              if (name.toLowerCase() === "white") mixColor = "black";
              if (name.toLowerCase() === "black") mixColor = "white";

              return (
                <button
                  key={name}
                  className={styles.swatch}
                  aria-label={name}
                  style={{
                    background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${mixColor} 30%, ${color}))`
                  }}
                  onClick={() => {
                    onSelect(palette, currentPage);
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
    </FocusTrap>
  );
};
/**
 * Main accessibility settings popup.
 *
 * This component controls:
 * - font size scaling
 * - font family selection (with dropdown + keyboard support)
 * - bold toggle
 * - color group customization
 * - color picker modal
 * - voice command handling via react-speech-recognition
 * - persistence of all settings via localStorage
 *
 * It also updates CSS variables directly on :root to apply
 * visual changes instantly across the entire application.
 *
 * @param onClose Called when the user closes the popup.
 */
export default function FontColorPopup({ onClose }: { onClose: () => void }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(100);
  const [currentPage, setCurrentPage] = useState<Page>("Normal");
  const [fontFamily, setFontFamily] = useState<string>(FONT_LIST[0]);
  const [isBold, setIsBold] = useState(false);
  const [currentColors, setCurrentColors] = useState<Record<string, string>>({});
  const [isAnyHovered, setIsAnyHovered] = useState(false);
  const fontDropdownRef = useRef<HTMLDivElement>(null);
  const dropdownItemsRef = useRef<(HTMLLIElement | null)[]>([]);
  const [fontDropdownOpen, setFontDropdownOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);


  const fontFuse = new Fuse(FONT_LIST, { threshold: 0.4, ignoreLocation: true });
  const colorFuse = new Fuse(Object.keys(colors), { threshold: 0.4, ignoreLocation: true });
  const normalizeFont = (spoken:string)=>fontFuse.search(spoken)[0]?.item||spoken;
  const normalizeColor = (spoken:string)=>colorFuse.search(spoken)[0]?.item||spoken;

  const commands:any[] = [
    { 
      command: ["font *", "set font *"], 
      callback: (spoken: string) => {
        const fontName = spoken.replace(/^(font |set font |gont )/i, "").trim();
        const matchedFont = normalizeFont(fontName);
    
        if (FONT_LIST.includes(matchedFont)) {
          handleFontFamilyChange(matchedFont);
    
          const index = FONT_LIST.findIndex(f => f === matchedFont);
          setFocusedIndex(index);
        }
      } 
    },
    { command:["open fonts","fonts"], callback:()=>{ setFontDropdownOpen(true) }},
    {
      command: "Dark",
      callback: () => {
        setCurrentPage("Dark");
      }
    },
    {
      command: "Normal",
      callback: () => {
        setCurrentPage("Normal");
      }
    },
    {
      command: "Light",
      callback: () => {
        setCurrentPage("Light");
      }
    },    
    { command:["font size *","size *", "font *"], callback:(size:string)=>handleFontSizeChange(parseInt(size)) },
    { 
      command:["bold on","bold off","bold","toggle bold","bald"], callback:()=>{ 
        handleFontFamilyChange(fontFamily)
        const checkbox=document.querySelector('input[type="checkbox"][checked]') as HTMLInputElement || document.querySelector('input[type="checkbox"]') as HTMLInputElement; 
        if(checkbox) checkbox.click(); 
      } 
    },
    { 
      command: ["default *","set * default"], 
      callback: (group: string) => {
        const matchedGroup = Object.keys(colorGroups).find(
          g => g.toLowerCase() === group.trim().toLowerCase()
        );
        if (!matchedGroup) return; 
          resetGroupToDefault(matchedGroup);
      } 
    },
        { command:["default all","set all default", "reset all"], callback:()=>resetAllToDefault() },
    { 
      command:["open *"], callback:(group:string)=>{
        const input = group.trim().toLowerCase();
        const groupKey = Object.keys(colorGroups).find(
          key => key.toLowerCase() === input
        );
        if (groupKey) openPicker(groupKey);
      }
    },
    { 
      command: ["set * *","color * for *", "make * *"], 
      callback: (group: string, colorSpoken: string) => {
        const input = group.trim().toLowerCase();
        const groupKey = Object.keys(colorGroups).find(
          key => key.toLowerCase() === input
        );
        if (groupKey){
          const color = normalizeColor(colorSpoken);
          const palette = colors[color] || Object.values(colors).flat()[0];
          applyColor(palette as string[], currentPage, groupKey); 
          setActiveGroup(groupKey)
        }
      }
    },    
    { 
      command:["select *", "color *"], callback:(colorSpoken:string)=>{ 
        console.log(colorSpoken)
        if(pickerOpen && activeGroup) { 
          const color=normalizeColor(colorSpoken); 
          if(colors[color]) {
            applyColor(colors[color] as string[],currentPage);
            setPickerOpen(false);
          }; 
        } 
      } 
    },
    { 
      command:["close", "clues", "exit"], callback:()=>{ 
        console.log(pickerOpen)
        if(pickerOpen) { setPickerOpen(false); } else { onClose() };
      } 
    }
  ];
  

  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      // Start continuous listening for voice commands
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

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
    if (isNaN(size)) return;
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

  const openPicker = (group: string) => {
    const savedColors: Record<string, SavedColor | string[]> = JSON.parse(localStorage.getItem("colors") || "{}");
    let page: Page = "Normal";
    if (savedColors[group] && "page" in savedColors[group]) page = (savedColors[group] as SavedColor).page;
    setActiveGroup(group);
    setCurrentPage(page);
    setPickerOpen(true);
  };

  const applyColor = (palette: string[], page: Page = "Normal", group?: string) => {
    const targetGroup = group || activeGroup;
    if (!targetGroup) return;
  
    const vars = colorGroups[targetGroup];
    if (!vars) {
      console.warn(`applyColor: color group "${targetGroup}" does not exist`);
      return;
    }
  
    vars.forEach(cssVar => {
      const index = getColorIndex(cssVar, page);
      let color = palette[index];
  
      // Ensure valid hex
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.fillStyle = color;
      color = ctx.fillStyle.toUpperCase();
  
      document.documentElement.style.setProperty(cssVar, color);
  
      if (cssVar === "--button") {
        const textColor = getContrastingTextColor(color);
        document.documentElement.style.setProperty("--button-text", textColor);
      }
    });
  
    // Logo brightness adjustment
    if (targetGroup === "Logo gradient left" || targetGroup === "Logo gradient right") {
      const left = getComputedStyle(document.documentElement).getPropertyValue("--logo-left").trim();
      const right = getComputedStyle(document.documentElement).getPropertyValue("--logo-right").trim();
      if (left && right) {
        const avg = (getBrightness(left) + getBrightness(right)) / 2;
        const titleColor = avg < 90 ? "#FFFFFF" : "#000000";
        document.documentElement.style.setProperty("--title", titleColor);
      }
    }
  
    // Save to localStorage
    const savedColors: Record<string, SavedColor> = JSON.parse(localStorage.getItem("colors") || "{}");
    savedColors[targetGroup] = { palette, page };
    localStorage.setItem("colors", JSON.stringify(savedColors));
  
    setCurrentColors(prev => ({ ...prev }));
    updateGlobalStyles();
  };
    
  const resetAllToDefault = () => {
    Object.keys(colorGroups).forEach(group =>
      colorGroups[group].forEach(cssVar =>
        document.documentElement.style.removeProperty(cssVar)
      )
    );
  
    localStorage.removeItem("colors");
  
    const defaultColors: Record<string, string> = {};
    Object.keys(colorGroups).forEach(group => {
      const computed = getComputedStyle(document.documentElement)
        .getPropertyValue(colorGroups[group][0])
        .trim();
      defaultColors[group] = normaliseHex(computed);
    });
  
    setCurrentColors(defaultColors);
  
    recalcTitleColor();
  
    updateGlobalStyles();
  };
    
  const resetGroupToDefault = (group: string) => {
    colorGroups[group].forEach(cssVar => 
      document.documentElement.style.removeProperty(cssVar)
    );
  
    const updatedColors: Record<string, string> = {};
    colorGroups[group].forEach(cssVar => {
      const val = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
      updatedColors[cssVar] = normaliseHex(val);
    });
    setCurrentColors(prev => ({ ...prev, ...updatedColors }));
  
    const savedColors: Record<string, SavedColor> = JSON.parse(localStorage.getItem("colors") || "{}");
    delete savedColors[group];
    localStorage.setItem("colors", JSON.stringify(savedColors));
  
    if (group === "Logo gradient left" || group === "Logo gradient right") {
      recalcTitleColor();
    }
  
    updateGlobalStyles();
  };
  
  const normaliseHex = (value: string) => {
    value = value.trim().toUpperCase();
  
    // Convert rgb() -> hex
    if (value.startsWith("RGB")) {
      const nums = value
        .replace(/[^\d,]/g, "")
        .split(",")
        .map(n => parseInt(n.trim(), 10));
  
      const hex = "#" + nums.map(n => n.toString(16).padStart(2, "0")).join("").toUpperCase();
      return hex;
    }
  
    // Convert 3-digit hex -> 6-digit
    if (/^#[0-9A-F]{3}$/i.test(value)) {
      return "#" + value[1] + value[1] + value[2] + value[2] + value[3] + value[3];
    }
  
    return value;
  };
  
  const getColorNameFromHex = (hexOrName: string) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = hexOrName.trim();
    const computedHex = ctx.fillStyle.toUpperCase(); 
  
    // Compare against your colors object
    for (const [name, palette] of Object.entries(colors)) {
      if (palette.map(c => c.toUpperCase()).includes(computedHex)) return name;
    }
    return "custom color";
  };
    
  const recalcTitleColor = () => {
    const left = getComputedStyle(document.documentElement)
      .getPropertyValue("--logo-left")
      .trim();
    const right = getComputedStyle(document.documentElement)
      .getPropertyValue("--logo-right")
      .trim();
  
    if (left && right) {
      const avg = (getBrightness(left) + getBrightness(right)) / 2;
      const titleColor = avg < 90 ? "#FFFFFF" : "#000000";
      document.documentElement.style.setProperty("--title", titleColor);
    }
  };
  
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (pickerOpen) {
          setPickerOpen(false); 
        } else {
          onClose(); 
        }
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose, pickerOpen]);
  
  useEffect(() => {
    const savedBold = localStorage.getItem("isBold") === "1";
    setIsBold(savedBold);
    document.documentElement.style.setProperty("--font-weight", savedBold ? "700" : "400");
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fontDropdownRef.current && !fontDropdownRef.current.contains(event.target as Node)) {
        setFontDropdownOpen(false); // close dropdown if clicked outside
      }
    };
  
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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

  useEffect(() => {
    const savedFontFamily = localStorage.getItem("fontFamily");
    if (savedFontFamily) {
      setFontFamily(savedFontFamily);
      document.documentElement.style.setProperty("--font-sans", savedFontFamily);
  
      // Set dropdown focused index to match saved font
      const index = FONT_LIST.findIndex(f => f === savedFontFamily);
      if (index >= 0) setFocusedIndex(index);
    }
  }, []);
  
  return (
    <FocusTrap>
      <div className={styles.overlay} onClick={!pickerOpen && onClose || void{}}>
        <div className={styles.container} onClick={e => e.stopPropagation()}>
          <h1 tabIndex={0} className={styles.title}>Accessibility Settings</h1>

          <div className={styles.fontSizeContainer}>
            <p className={styles.fontSizeLabel}>Font Size: {fontSize}%</p>
            <input
              aria-label={`Font size, set as ${fontSize}`}
              type="range"
              min={50}
              max={150}
              step={5}
              value={isNaN(fontSize) ? "100" : fontSize}
              onChange={e => handleFontSizeChange(parseInt(e.target.value))}
              className={styles.rangeInput}
            />
          </div>


          <div className={styles.fontFamilyContainer}>
            <label>Font:</label>
            <div
              className={styles.customDropdown}
              tabIndex={0}
              ref={fontDropdownRef}
              onClick={() => setFontDropdownOpen(prev => !prev)}
              onKeyDown={e => {
                if (!fontDropdownOpen) {
                  // Open dropdown on ArrowDown / ArrowUp
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    setFontDropdownOpen(true);
                    setFocusedIndex(0);
                    setFontFamily(FONT_LIST[0]);
                    e.preventDefault();
                    return;
                  }
              
                  // **Open dropdown on Enter or Space when closed**
                  if (e.key === "Enter" || e.key === " ") {
                    setFontDropdownOpen(true);
                    setFocusedIndex(0);
                    setFontFamily(FONT_LIST[0]);
                    e.preventDefault();
                    return;
                  }
                }
              
                if (fontDropdownOpen) {
                  let nextIndex = focusedIndex;
                  if (e.key === "ArrowDown") {
                    nextIndex = (focusedIndex + 1) % FONT_LIST.length;
                    e.preventDefault();
                  } else if (e.key === "ArrowUp") {
                    nextIndex = (focusedIndex - 1 + FONT_LIST.length) % FONT_LIST.length;
                    e.preventDefault();
                  } else if (e.key === "Enter" || " ") {
                    setFontDropdownOpen(false);
                    e.preventDefault();
                    return;
                  } else if (e.key === "Escape") {
                    setFontDropdownOpen(false);
                    e.preventDefault();
                    return;
                  }
              
                  setFocusedIndex(nextIndex);
                  const font = FONT_LIST[nextIndex];
                  setFontFamily(font); // update font preview immediately
                  document.documentElement.style.setProperty("--font-sans", font);
                  localStorage.setItem("fontFamily", font);
                  const item = dropdownItemsRef.current[nextIndex];
                  if (item) item.scrollIntoView({ block: "nearest" });
                }
              }}
              >
              <span className={styles.dropdownButton}>{fontFamily}</span>
              {fontDropdownOpen && (
                <ul className={styles.dropdownList}>
                  {FONT_LIST.map((f, i) => (
                    <li
                      key={f}
                      ref={el => {(dropdownItemsRef.current[i] = el)}}
                      className={`${styles.dropdownItem} ${i === focusedIndex && !isAnyHovered ? "focused-font" : ""}`}
                      style={{ fontFamily: f }}
                      onMouseEnter={() => {setIsAnyHovered(true);setFocusedIndex(i)}}
                      onMouseLeave={() => setIsAnyHovered(false)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFontFamily(f);
                        setFocusedIndex(i);
                        setFontDropdownOpen(false);
                        document.documentElement.style.setProperty("--font-sans", f);
                        localStorage.setItem("fontFamily", f);
                      }}
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>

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
            <h1 tabIndex={0} className={styles.colorTitle}>Colours</h1>
            {Object.keys(colorGroups).map(group => (
              <div key={group} className={styles.groupRow}>
                <span>{group}</span>
                <button className={styles.defaultColorButton} onClick={() => resetGroupToDefault(group)} aria-label={`set ${group} as default`}>
                  Default
                </button>
                <button
                  className={styles.colorButton}
                  aria-label={`${group} currently set as ${getColorNameFromHex(currentColors[colorGroups[group][0]] || getComputedStyle(document.documentElement).getPropertyValue(colorGroups[group][0]).trim())}`}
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
              Reset Colours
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
          onPageChange={p => setCurrentPage(p)}
        />
      </div>
    </FocusTrap>
  );
}