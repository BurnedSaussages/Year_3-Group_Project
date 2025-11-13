import React from "react";
import styles from "@/styles/games.module.css";

interface TagProps { name: string, tagType: string, icon: string}
const TagExample: React.FC<TagProps> = ({ name, tagType, icon }) => {
    return <p className={`${styles["results-tag"]} ${styles[`${tagType}`]}`}>{name}</p>;
}
export default TagExample;