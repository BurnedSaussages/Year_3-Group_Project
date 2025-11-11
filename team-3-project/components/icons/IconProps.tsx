/**
 * @module components/icons/IconProps
 * @name iconProps
 * @description 
 * Shared TypeScript interface for SVG icon components.
 * Defines common properties for customizing icon color, background, and CSS classes.
 */

/**
 * Props for all icon components.
 *
 * @property {string} [color] - Fill color of the SVG icon (defaults vary by component).
 * @property {string} [className] - Optional CSS class for sizing, positioning, or styling.
 * @property {string} [backgroundColor] - Optional background color if supported by the icon.
 *
 * @example
 * ```tsx
 * const props: IconProps = { color: "#FF0000", className: "icon-sm" };
 * ```
 */


export interface IconProps {
    color?: string;
    className?: string;
    backgroundColor?: string;
  }
  
  export default IconProps;
  