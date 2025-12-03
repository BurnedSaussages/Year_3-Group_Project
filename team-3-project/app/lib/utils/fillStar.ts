/**
 * Calculates which Star SVG is required for an individual star in a group of 5 stars
 * (If only one filled star is required, don't bother with this function - just use the Star's default "filled"
 * parameter)
 * @param {number} rating - the game's overall rating (1 to 5)
 * @param {number} star - which number the star represents (1 to 5)
 * @returns {string} "filled" | "half | "empty" - the name of the Star SVG to use
 * @example
 * // returns "half"
 * fillStar(2.8, 3);
 */
export function fillStar(rating: number, star: number): string {
    return (rating>=star) ? "filled" : (rating>=(star-0.5)) ? "half" : "empty";
}