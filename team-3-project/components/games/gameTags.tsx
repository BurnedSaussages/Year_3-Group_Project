import React from 'react';
import Tag from "./tag";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css"

interface GameTagsProps { game: GameOverview }
const GameTags: React.FC<GameTagsProps> = ({ game }) => {
    let tags: string[][] = [];
    if (game.categories != null) {
        game.categories.split(',').map((name: string) => {
            tags.push([name, "category-tag", ""]);
        });
    }
    if (game.tags != null) {
        game.tags.split(',').map((name: string) => {
            tags.push([name, "other-tag", ""]);
        });
    }
    return (
        <ul className={styles["tag-list"]}>
            {tags.map((tag: string[]) => (
                <li key={tags.indexOf(tag)} className={styles["tag-list-item"]}>
                    <Tag name={tag[0]} tagType={tag[1]} icon={tag[2]}/>
                </li>
            ))}
        </ul>
    );
}
export default GameTags;