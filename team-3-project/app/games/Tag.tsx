import React from "react";
import styles from "@/styles/games.module.css";

interface TagProps { name: string, colour: string, icon: string}
const Tag: React.FC<TagProps> = ({ name, colour, icon }) => {
    return <p className={styles["results-tag"]}>{name}</p>;
    // return <p className={`bg-emerald-200 text-emerald-900 p-1 pl-2 pr-2 m-2 first:ml-0 rounded-xl inline`}>{name}</p>;
}
export default Tag;