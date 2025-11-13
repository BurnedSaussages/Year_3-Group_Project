import React from 'react';
import Star from "@/components/games/star";
import {fillStar} from "@/components/games/star";
import styles from "@/styles/games.module.css";

// for the interface and props
// https://medium.com/@clarencecabiles07/passing-props-dynamically-in-next-js-with-typescript-9a0dfabbd541
interface StarRatingProps { rating: number, reviews: number }
const StarRating: React.FC<StarRatingProps> = ({ rating, reviews }) => {
    return (
        <div>
            <Star filled={fillStar(rating, 1)}/>
            <Star filled={fillStar(rating, 2)}/>
            <Star filled={fillStar(rating, 3)}/>
            <Star filled={fillStar(rating, 4)}/>
            <Star filled={fillStar(rating, 5)}/>
            <p className={styles["star-rating"]}>{rating}</p>
            <p className={styles["star-reviews"]}>({reviews} reviews)</p>
        </div>
    );
};
export default StarRating;