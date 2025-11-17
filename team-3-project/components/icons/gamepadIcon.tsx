/**
 * @module components/icons/gamepadIcon
 * @name GamepadIcon
 * @description
 * SVG icon representing a gamepad.
 * 
 * Features:
 * - Customizable fill color
 * - Accepts additional CSS class names
 * - Includes accessibility attributes (`role` and `aria-label`)
 */

import React, { JSX } from "react";
import svgPaths from "./svgPaths";
import IconProps from "./IconProps";

/**
 * GamepadIcon component.
 *
 * Renders a gamepad SVG icon.
 *
 * @param {IconProps} props - Icon properties
 * @param {string} [props.color="white"] - Fill color of the icon
 * @param {string} [props.className] - Additional CSS class names
 * @returns {JSX.Element | null} The gamepad SVG icon, or null if the path is missing
 *
 * @example
 * ```tsx
 * <GamepadIcon color="var(--primary)" className="icon-large" />
 * ```
 */
const GamepadIcon: React.FC<IconProps> = ({ color = "white", className }): JSX.Element | null => {
  if (!svgPaths?.pGamepadIcon) return null; // Safety check for missing path

  return (
    <svg
      className={className}
      width="100%"
      height="100%"
      viewBox="0 0 23 18"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Gamepad icon"
    >
      <path d={svgPaths.pGamepadIcon} fill={color} />
    </svg>
  );
};

export default GamepadIcon;
