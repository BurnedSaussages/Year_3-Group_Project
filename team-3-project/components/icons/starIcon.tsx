import {JSX} from "react";
import svgPaths from "@/components/icons/svgPaths";
import styles from "@/styles/games.module.css";

/**
 * Props for the StarIcon component (can be null)
 */
interface StarIconProps { filled?: string, classname?: string, color?: string }

/**
 * Renders a Star SVG icon for game ratings
 * @param {string} [filled="filled"] - determines which Star SVG to use (filled, half, or empty)
 * @param {string} [color="var(--star)"] - what colour to fill the SVG (default colour is yellow)
 * @returns {JSX.Element} - the Star SVG icon
 * @example
 * // returns yellow half-filled Star SVG icon
 * // see {@link fillStar}
 * <StarIcon filled={fillStar(2.8, 3)} />
 * @example
 * // returns black empty Star SVG icon
 * <StarIcon filled="empty" color="black" />
 * @example
 * // returns yellow filled Star SVG icon
 * <StarIcon />
 */
export default function StarIcon({filled="filled", color="var(--star)"}: StarIconProps): JSX.Element {
    let star = filled==="empty" ? svgPaths.pStarEmpty : filled==="half" ? svgPaths.pStarHalf : svgPaths.pStarFilled;
    return (
        <svg className={styles["star"]} fill={color} viewBox="0 0 640 640">
            <path d={star} fill={color}/>
        </svg>
    );
}