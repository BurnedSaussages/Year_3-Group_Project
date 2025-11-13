import React, {ReactNode} from "react";
import styles from "@/styles/games.module.css";

interface TagProps { name: string, tagType: string, icon: ReactNode }
const Tag: React.FC<TagProps> = ({ name, tagType, icon }) => {
    return <p className={`${styles["results-tag"]} ${styles[`${tagType}`]}`}>{icon} {name}</p>;
}
export default Tag;