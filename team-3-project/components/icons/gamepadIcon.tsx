import React from "react";
import svgPaths from "./svgPaths";
import IconProps from "./IconProps";

/**
 * @file GamepadIcon.tsx
 * @module GamepadIcon
 * @description 
 * Reusable and customizable SVG gamepad icon component.
 * 
 * Renders an accessible inline SVG using predefined path data. 
 * Supports customizable color and CSS classes for flexible styling.
 */

/**
 * GamepadIcon component.
 *
 * Renders an SVG of a gamepad icon. Used throughout the app to represent
 * games or gaming features.
 *
 * @param {IconProps} props - Icon appearance configuration.
 * @param {string} [props.color='white'] - Fill color for the SVG.
 * @param {string} [props.className] - Optional CSS class for sizing or layout.
 *
 * @example
 * ```tsx
 * <GamepadIcon color="#00FF00" className="w-6 h-6" />
 * ```
 *
 * @returns {JSX.Element | null} Rendered SVG element or `null` if SVG path data is missing.
 */
const GamepadIcon: React.FC<IconProps> = ({ color = "white", className }) => {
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
