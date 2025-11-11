import React from 'react';
import Image from "next/image";

// for the interface and props
// https://medium.com/@clarencecabiles07/passing-props-dynamically-in-next-js-with-typescript-9a0dfabbd541
interface StarRatingProps { rating: number, reviews: number }
const StarRating: React.FC<StarRatingProps> = ({ rating, reviews }) => {
    return (
        <div className="flex">
            <Star filled={fillStar(rating, 1)}/>
            <Star filled={fillStar(rating, 2)}/>
            <Star filled={fillStar(rating, 3)}/>
            <Star filled={fillStar(rating, 4)}/>
            <Star filled={fillStar(rating, 5)}/>
            <p className="pl-2">{rating} ({reviews} reviews)</p>
        </div>
    );
};
export default StarRating;

interface StarProps { filled: string }
const Star: React.FC<StarProps> = ({ filled }) => {
    return <Image src={`/./star-${filled}.svg`} width={24} height={24} alt={`${filled} star`}/>;
};

function fillStar(rating: number, star: number): string {
    return (rating>=star) ? "filled" : (rating>=(star-0.5)) ? "half" : "empty";
}