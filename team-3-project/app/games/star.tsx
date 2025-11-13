import React from "react";
import Image from "next/image";
import styles from "@/styles/games.module.css";

interface StarProps { filled: string }
const Star: React.FC<StarProps> = ({ filled }) => {
    return <Image
        src={`/./star-${filled}.svg`}
        width={24}
        height={24}
        alt={`${filled} star`}
        className={styles["star"]}
    />;
};
export default Star;

export function fillStar(rating: number, star: number): string {
    return (rating>=star) ? "filled" : (rating>=(star-0.5)) ? "half" : "empty";
}