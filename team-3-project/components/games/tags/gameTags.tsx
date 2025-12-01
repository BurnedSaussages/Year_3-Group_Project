import React from "react";
import Tag from "@/components/games/tags/tag";
import styles from "@/styles/games.module.css"

/**
 * Props for the GameTags component (can be null in theory)
 */
interface GameTagsProps { gameCategories?: string; gameTags?: string }

/**
 * Displays the category and accessibility/other tags for each SearchResult (hidden on mobile)
 * @param gameCategories - from the game_categories database table
 * @param gameTags - from the game_tags database table
 * @returns a horizontal list of Tags, category tags first, then other tags after
 * @example
 * // returns the casual, puzzle, colourblind-friendly, relaxing, and singleplayer tags
 * <GameTags gameCategories="Casual, Puzzle" gameTags="Colourblind-friendly, Relaxing, Singleplayer" />
 */
const GameTags: React.FC<GameTagsProps> = ({ gameCategories, gameTags }) => {
    const tags = getTagsList(gameCategories, gameTags);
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

/**
 * Creates a single list of tags for the GameTags component to iterate over
 * @param {string?} gameCategories - names of categories from the database
 * @param {string?} gameTags - names of accessibility/other tags from the database
 * @returns {string[][]} tags - a list of each tag, including the tag's name and what style to apply to it
 * @example
 * // returns [["Puzzle", "category-tag", ""], ["Colourblind-friendly", "other-tag", ""], ["Singleplayer", "other-tag", ""]]
 * getTagsList("Puzzle", "Colourblind-friendly, Singleplayer");
 */
function getTagsList(gameCategories?: string, gameTags?: string): string[][] {
    let tags: string[][] = [];
    if (gameCategories != null) {
        gameCategories.split(",").map((name: string) => {
            tags.push([name, "category-tag", ""]);
        });
    }
    if (gameTags != null) {
        gameTags.split(",").map((name: string) => {
            tags.push([name, "other-tag", ""]);
        });
    }
    return tags;
}