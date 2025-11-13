

/**
 * @module components/icons/handIcon
 * @name HandIcon
 * @description
 * SVG icon representing a hand.
 * 
 * Features:
 * - Customizable fill color
 * - Accepts additional CSS class names
 */

import svgPaths from "./svgPaths";
import IconProps from "./iconProps";
import { JSX } from "react";

/**
 * HandIcon component.
 *
 * Renders a hand SVG icon.
 *
 * @param {IconProps} props - Icon properties
 * @param {string} [props.color="white"] - Fill color of the icon
 * @param {string} [props.className] - Additional CSS class names
 * @returns {JSX.Element} The hand SVG icon
 *
 * @example
 * ```tsx
 * <HandIcon color="var(--mobility)" className="icon-medium" />
 * ```
 */
function HandIcon({ color = "white", className }: IconProps): JSX.Element {
  return (
    <svg className={className} fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
      <g clipPath="url(#clip0_hand)">
        <path d={svgPaths.pHandIcon} fill={color} />
      </g>
      <defs>
        <clipPath id="clip0_hand">
          <path d="M0 0H16V16H0V0Z" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

export default HandIcon;
