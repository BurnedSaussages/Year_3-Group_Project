/**
 * @module components/icons/brainIcon
 * @name BrainIcon
 * @description
 * SVG icon representing a brain.
 * 
 * Features:
 * - Customizable fill color
 * - Accepts additional CSS class names
 */

import svgPaths from "./svgPaths";
import IconProps from "./iconProps";
import { JSX } from "react";

/**
 * BrainIcon component.
 *
 * Renders a brain SVG icon.
 *
 * @param {IconProps} props - Icon properties
 * @param {string} [props.color="white"] - Fill color of the icon
 * @param {string} [props.className] - Additional CSS class names
 * @returns {JSX.Element} The brain SVG icon
 *
 * @example
 * ```tsx
 * <BrainIcon color="var(--cognitive)" className="icon-large" />
 * ```
 */
function BrainIcon({ color = "white", className }: IconProps): JSX.Element {
  return (
    <svg className={className} fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
      <g clipPath="url(#clip0_brain)">
        <path d={svgPaths.pBrain} fill={color} />
      </g>
      <defs>
        <clipPath id="clip0_brain">
          <path d="M0 0H16V16H0V0Z" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

export default BrainIcon;
