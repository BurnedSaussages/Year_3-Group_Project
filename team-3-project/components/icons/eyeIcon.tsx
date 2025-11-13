/**
 * @module components/icons/eyeIcon
 * @name EyeIcon
 * @description
 * SVG icon representing an eye.
 * 
 * Features:
 * - Customizable fill color
 * - Accepts additional CSS class names
 */

import svgPaths from "./svgPaths";
import IconProps from "./iconProps";
import { JSX } from "react";

/**
 * EyeIcon component.
 *
 * Renders an eye SVG icon.
 *
 * @param {IconProps} props - Icon properties
 * @param {string} [props.color="white"] - Fill color of the icon
 * @param {string} [props.className] - Additional CSS class names
 * @returns {JSX.Element} The eye SVG icon
 *
 * @example
 * ```tsx
 * <EyeIcon color="var(--visual)" className="icon-large" />
 * ```
 */
function EyeIcon({ color = "white", className }: IconProps): JSX.Element {
  return (
    <svg className={className} fill="none" preserveAspectRatio="none" viewBox="0 0 20 16">
      <g clipPath="url(#clip0_eye)">
        <path d={svgPaths.pEye} fill={color} />
      </g>
      <defs>
        <clipPath id="clip0_eye">
          <path d="M0 0H20V16H0V0Z" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

export default EyeIcon;