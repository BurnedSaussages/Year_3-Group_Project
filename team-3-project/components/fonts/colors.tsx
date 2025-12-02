/**
 * Maps UI color groups to their associated CSS variable names.
 *
 * Each group represents a section of the UI that can have customizable colors.
 */
export const colorGroups: Record<string, string[]> = {
    "Logo gradient left": ["--logo-left"],
    "Logo gradient right": ["--logo-right"],
    "Buttons": ["--button"],
    "Visual icon": ["--visual-text","--visual-faded"],
    "Cognitive icon": ["--cognitive-text","--cognitive-faded"],
    "Speech icon": ["--speech-text","--speech-faded"],
    "Hearing icon": ["--hearing-text","--hearing-faded"],
    "Mobility icon": ["--mobility-text","--mobility-faded"]
};

/**
 * Predefined color palettes grouped by color name.
 *
 * Each array contains shades ordered from darkest to lightest (or custom order):
 * [Darkest, Dark, Normal, Light, Lightest/Faded]
 */
export const colors: Record<string, string[]> = {

    // Reds
    crimson:    ["#7A0011", "#990020", "#E53935", "#F87171", "#FFE5E5"],
    firebrick:  ["#8B0000", "#A30020", "#B22222", "#E25858", "#FFD6D6"],
    scarlet:    ["#900000", "#A10000", "#FF0000", "#FF5A5A", "#FFE5E5"],
    tomato:     ["#8B2500", "#A03210", "#FF6347", "#FF8A78", "#FFECE5"],
    darkred:    ["#5C0000", "#700000", "#8B0000", "#B22222", "#FFD6D6"],
  
    // Oranges
    orange:         ["#833700", "#993F00", "#FF7F00", "#FFA74D", "#FFF2E0"],
    coral:          ["#813826", "#994033", "#FF6347", "#FF8A78", "#FFECE5"],
    darkorange:     ["#764100", "#8B5000", "#FFA500", "#FFB84D", "#FFF4E3"],
    gold:           ["#764100", "#8B5000", "#FFD700", "#FFE066", "#FFF8E5"],
    yelloworange:   ["#764100", "#8B5000", "#FFAA33", "#FFCC80", "#FFF5E0"],
  
    // Greens
    forestgreen: ["#0B3D0B", "#136213", "#228B22", "#32CD32", "#E5FFE5"],
    limegreen:   ["#1C5D1C", "#2A7A2A", "#32CD32", "#66FF66", "#E5FFE5"],
    olive:       ["#3B3B0B", "#55550B", "#808000", "#A6A633", "#F0F0E5"],
    seagreen:    ["#1A5B36", "#2B7D52", "#3CB371", "#66D39A", "#E5FFF0"],
    darkgreen:   ["#006400", "#007500", "#008000", "#32CD32", "#E5FFE5"],
  
    // Light Blues
    lightblue:   ["#0D47A1", "#1459B8", "#2196F3", "#64B5F6", "#E0F7FF"],
    skyblue:     ["#0E4C94", "#1663AA", "#42A5F5", "#90CAF9", "#E5F4FF"],
    cyan:        ["#005659", "#006E70", "#00BCD4", "#4DD0E1", "#E0FFFF"],
    turquoise:   ["#015951", "#027066", "#40E0D0", "#66FFF0", "#E5FFFB"],
    teal:        ["#004D4D", "#006262", "#008080", "#33CCCC", "#E5FFFF"],
  
    // Dark Blues
    navy:        ["#000080", "#000099", "#00008B", "#0000CD", "#E5E5FF"],
    midnightblue:["#191970", "#2B297B", "#191970", "#4169E1", "#E5E5FF"],
    royalblue:   ["#002366", "#003580", "#4169E1", "#6495ED", "#E5EFFF"],
    darkslateblue:["#483D8B", "#5A4AAE", "#6A5ACD", "#7B68EE", "#E5E5FF"],
    prussianblue:["#003153", "#004070", "#003366", "#336699", "#E5EFFF"],
  
    // Purples
    purple:      ["#4B0082", "#5C0095", "#800080", "#B266FF", "#F3E8FF"],
    orchid:      ["#691792", "#8024A6", "#DA70D6", "#E6A6E6", "#F3E8FF"],
    violetred:   ["#8B008B", "#9B009B", "#C71585", "#E066A1", "#FFE8FA"],
    fuchsia:     ["#7C067C", "#900090", "#FF33FF", "#FF99FF", "#FFE8FA"],
    plum:        ["#702A68", "#84337F", "#DDA0DD", "#E6A6E6", "#F3E8FF"],
  
    // Greys + Browns
    veryDarkgrey:["#1A1A1A", "#242424", "#333333", "#555555", "#E5E5E5"],
    darkgrey:    ["#1A1A1A", "#333333", "#555555", "#AAAAAA", "#E5E5E5"],
    grey:        ["#333333", "#4D4D4D", "#808080", "#B3B3B3", "#F0F0F0"],
    lightgrey:   ["#4D4B4B", "#666666", "#999999", "#CCCCCC", "#F5F5F5"],
    saddlebrown: ["#4B2E2E", "#603C3C", "#8B4513", "#C78C5D", "#FFEDD5"],
  
  };

/**
 * Base font sizes (in pixels) used as reference for scaling.
 * 
 * These are used to calculate scaled font sizes when the user adjusts accessibility settings.
 */
export const ORIGINAL_FONT_SIZES: Record<string, number> = {
  "--font-size-extra-large": 48,
  "--font-size-hero-title": 36,
  "--font-size-hero-text": 20,
  "--font-size-title": 26,
  "--font-size-text": 16,
  "--font-size-description": 12,
};
  
/**
 * List of supported fonts for the accessibility popup.
 * 
 * Includes standard system fonts, dyslexia-friendly fonts, and decorative fonts.
 */
export const FONT_LIST = [
    "Arial",
    "OpenDyslexic",
    "Dyslexie",
    "Calibri",
    "Times New Roman",
    "Verdana",
    "Cambria",
    "Garamond",
    "Georgia",
    "Trebuchet MS",
    "Helvetica",
    "Tahoma",
    "Courier New",
    "Century Gothic",
    "Bookman Old Style",
    "Palatino Linotype",
    "Franklin Gothic Medium",
    "Lucida Sans",
    "Segoe UI",
    "Consolas",
    "Impact",
    "Comic Sans MS",
    "Chiller",
    "Jokerman",
    "Papyrus",
    "Curlz MT",
    "Wingdings",
    "Webdings",
    "Bradley Hand",
    "Gigi",
    "Harlow Solid",
    "Kristen ITC",
    "Lucida Handwriting",
    "Algerian",
    "Ravie",
    "Wide Latin",
    "Old English Text MT",
    "Viner Hand",
    "Snap ITC",
    "Stencil"
  ];