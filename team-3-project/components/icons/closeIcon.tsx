import {JSX} from "react";
import IconProps from "@/components/icons/iconProps";
import svgPaths from "@/components/icons/svgPaths";

/**
 * Renders a Close "X" SVG icon (initially for the mobile filters dialog)
 * @param {string} color - what colour to fill the SVG
 * @param {string} className - what style to apply (size, cursor changing on hover, etc)
 * @returns {JSX.Element} the Close SVG icon
 * @example
 * // returns a purple Close SVG with the "close-filter-icon" style applied
 * <CloseIcon className={styles["close-filter-icon"]} color="var(--purple-main)"/>
 */
export default function CloseIcon({color, className}: IconProps): JSX.Element {
    return (
        <svg className={className} fill="none" viewBox="0 0 640 640">
            <path d={svgPaths.pCloseIcon} fill={color}/>
        </svg>
    );
}