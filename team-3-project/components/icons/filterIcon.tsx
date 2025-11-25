import IconProps from "@/components/icons/iconProps";
import {JSX} from "react";
import svgPaths from "@/components/icons/svgPaths";

/**
 * Renders a Filter SVG icon (initially for the mobile filter button)
 * @param {string} [color="white"] - what colour to fill the SVG
 * @param {string} className - what style to apply (size, cursor changing on hover, etc)
 * @returns {JSX.Element} the Filter SVG icon
 * @example
 * // returns a black or white Filter SVG (in light or dark mode respectively)
 * <FilterIcon className={styles["filter-icon"]} color="var(--text-primary)"/>
 */
export default function FilterIcon({ color = "white", className }: IconProps): JSX.Element {
    return (
        <svg className={className} fill="none" viewBox="0 0 640 640">
            <path d={svgPaths.pFilter} fill={color} />
        </svg>
    );
}