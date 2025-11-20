import React from "react";
import Image from "next/image";
import styles from "@/styles/games.module.css";

/**
 * Props for the Star component (can be null)
 */
interface StarProps { filled?: string }

/**
 * Renders a Star SVG icon for game ratings
 * @param {string} [filled="filled"] - determines which Star SVG to use (filled, half, or empty)
 * @returns {Image} - the Star SVG icon
 * @example
 * // returns half-filled Star SVG icon
 * // see {@link fillStar}
 * <Star filled={fillStar(2.8, 3)} />
 * @example
 * // returns empty Star SVG icon
 * <Star filled="empty" />
 * @example
 * // returns filled Star SVG icon
 * <Star />
 */
const Star: React.FC<StarProps> = ({ filled = "filled" }) => {
    return <Image
        src={`/./star-${filled}.svg`}
        width={24}
        height={24}
        alt={`${filled} star`}
        className={styles["star"]}
    />;
};
export default Star;