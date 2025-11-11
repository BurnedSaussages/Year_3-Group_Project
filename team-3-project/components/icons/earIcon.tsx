/**
 * @module components/icons/earIcon
 * @name EarIcon
 * @description
 * SVG icon representing an ear.
 * 
 * Features:
 * - Customizable fill color
 * - Accepts additional CSS class names
 */

import svgPaths from "./svgPaths";
import IconProps from "./iconProps";
import { JSX } from "react";

/**
 * EarIcon component.
 *
 * Renders an ear SVG icon.
 *
 * @param {IconProps} props - Icon properties
 * @param {string} [props.color="white"] - Fill color of the icon
 * @param {string} [props.className] - Additional CSS class names
 * @returns {JSX.Element} The ear SVG icon
 *
 * @example
 * ```tsx
 * <EarIcon color="var(--hearing)" className="icon-medium" />
 * ```
 */
function EarIcon({ color = "white", className }: IconProps): JSX.Element {
  return (
    <svg className={className} fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
      <g clipPath="url(#clip0_ear)">
        <path d={svgPaths.pEar} fill={color} />
      </g>
      <defs>
        <clipPath id="clip0_ear">
          <path d="M0 0H16V16H0V0Z" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

export default EarIcon;
