import React, {ReactNode} from "react";
import styles from "@/styles/games.module.css";

/**
 * Props for the Tag component
 */
interface TagProps { name: string, tagType: string, icon: ReactNode }

/**
 * Renders a pill/chip-style component with a coloured background (and optional icon to the left of the text)
 * @param name - the text to be displayed
 * @param tagType - acts as the className: what colour the text and background should be (plus any additional styles)
 * @param icon - not actually required
 * @returns a single paragraph element
 * @example
 * // returns blue eye icon next to the word "Vision" in dark blue, against a light blue background
 * <Tag name="Vision" tagType="vision-tag" icon={<EyeIcon color="var(--visual)" className={styles["icon"]}/>} />
 * @example
 * // returns dark green text against a light green background, with no icon
 * <Tag name="Casual" tagType="category-tag" icon="" />
 */
const Tag: React.FC<TagProps> = ({ name, tagType, icon }) => {
    return <p className={`${styles["results-tag"]} ${styles[`${tagType}`]}`}>{icon} {name}</p>;
}
export default Tag;