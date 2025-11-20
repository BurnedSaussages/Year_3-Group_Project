import React from "react";
import StarIcon from "@/components/icons/starIcon";
import styles from "@/styles/games.module.css";

// for the interface and props
// https://medium.com/@clarencecabiles07/passing-props-dynamically-in-next-js-with-typescript-9a0dfabbd541
/**
 * Props for the StarRating component
 */
interface StarRatingProps { rating: number, reviews: number }

/**
 * Component to display a 5-star rating (and the number of reviews) for an individual game
 * @param {number} rating - the overall 5-star rating (1 to 5)
 * @param {number} reviews - the total number of reviews (hidden on mobile)
 * @returns an element containing the 5 stars, the rating, and reviews all on a single line
 * @example
 * // returns 3 filled stars, 1 half star, 1 empty star, and "3.6 (10 reviews)"
 * <StarRating rating={3.6}, reviews={10} />
 */
const StarRating: React.FC<StarRatingProps> = ({ rating, reviews }) => {
    return (
        <div>
            <StarIcon filled={fillStar(rating, 1)}/>
            <StarIcon filled={fillStar(rating, 2)}/>
            <StarIcon filled={fillStar(rating, 3)}/>
            <StarIcon filled={fillStar(rating, 4)}/>
            <StarIcon filled={fillStar(rating, 5)}/>
            <p className={styles["star-rating"]}>{rating}</p>
            <p className={styles["star-reviews"]}>({reviews} reviews)</p>
        </div>
    );
};
export default StarRating;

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