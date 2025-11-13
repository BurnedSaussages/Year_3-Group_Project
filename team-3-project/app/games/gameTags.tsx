import React from 'react';
import Tag from "./Tag";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css"

interface GameTagsProps { game: GameOverview }
const GameTags: React.FC<GameTagsProps> = ({ game }) => {
    let tags: string[][] = [];
    // console.log(game.disabilities);
    // game.disabilities.split(',').map((name: string) => {
    //     tags.push([name, "pink", ""]);
    // });
    game.categories.split(',').map((name: string) => {
        tags.push([name, "teal", ""]);
    });
    game.tags.split(',').map((name: string) => {
        tags.push([name, "emerald", ""]);
    });
    if (game.apple_available) { tags.push(["iOS", "blue", ""])}
    if (game.google_available) { tags.push(["Android", "green", ""])}
    return (
        <ul className="pt-2 pb-2 m-0">
            {tags.map((tag: string[]) => (
                <li key={tags.indexOf(tag)} className='p-0 m-0 inline'>
                    <Tag name={tag[0]} colour={tag[1]} icon={tag[2]}/>
                </li>
            ))}
        </ul>
    );
}
export default GameTags;