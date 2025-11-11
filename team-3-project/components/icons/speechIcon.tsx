/**
 * @module components/icons/speechIcon
 * @name SpeechIcon
 * @description
 * SVG icon representing speech (communication).
 * 
 * Features:
 * - Customizable fill color
 * - Accepts additional CSS class names
 */

import svgPaths from "./svgPaths";
import IconProps from "./iconProps";
import { JSX } from "react";

/**
 * SpeechIcon component.
 *
 * Renders a speech SVG icon.
 *
 * @param {IconProps} props - Icon properties
 * @param {string} [props.color="white"] - Fill color of the icon
 * @param {string} [props.className] - Additional CSS class names
 * @returns {JSX.Element} The speech SVG icon
 *
 * @example
 * ```tsx
 * <SpeechIcon color="var(--speech)" className="icon-large" />
 * ```
 */
function SpeechIcon({ color = "white", className }: IconProps): JSX.Element {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 32 32"
      preserveAspectRatio="xMidYMid meet"
    >
      <path d={svgPaths.pSpeech} fill={color} />
    </svg>
  );
}

export default SpeechIcon;
