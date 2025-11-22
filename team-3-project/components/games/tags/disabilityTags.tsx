import React from "react";
import Tag from "@/components/games/tags/tag";
import BrainIcon from "@/components/icons/brainIcon";
import EarIcon from "@/components/icons/earIcon";
import HandIcon from "@/components/icons/handIcon";
import SpeechIcon from "@/components/icons/speechIcon";
import EyeIcon from "@/components/icons/eyeIcon";
import styles from "@/styles/games.module.css";

/**
 * Props for the DisabilityTags component
 */
interface DisabilityTagsProps { cognitive: boolean; hearing: boolean, motor: boolean, speech: boolean, vision: boolean }

/**
 * Displays the relevant disability tags next to the star rating on each SearchResult (hidden on mobile)
 * @param cognitive - if the game is cognitive accessible in the database
 * @param hearing - if the game is hearing accessible in the database
 * @param motor - if the game is motor accessible in the database
 * @param speech - if the game is speech accessible in the database
 * @param vision - if the game is vision accessible in the database
 * @returns a horizontal list of Tags
 * @example
 * // returns the cognitive tag and the motor tag
 * <DisabilityTags cognitive={true} hearing={false} motor={true} speech={false} vision={false} />
 */
const DisabilityTags: React.FC<DisabilityTagsProps> = ({cognitive, hearing, motor, speech, vision}) => {
    return (
        <ul className={styles["tag-list"]}>
            {cognitive ? <li key="Cognitive" className={styles["tag-list-item"]}>
                <Tag name="Cognitive" tagType="cognitive-tag" icon={<BrainIcon color="var(--cognitive-text)" className={styles["icon"]}/>}/>
            </li> : null}
            {hearing ? <li key="Hearing" className={styles["tag-list-item"]}>
                <Tag name="Hearing" tagType="hearing-tag" icon={<EarIcon color="var(--hearing-text)" className={styles["icon"]}/>}/>
            </li> : null}
            {motor ? <li key="Motor" className={styles["tag-list-item"]}>
                <Tag name="Motor" tagType="motor-tag" icon={<HandIcon color="var(--mobility-text)" className={styles["icon"]}/>}/>
            </li> : null}
            {speech ? <li key="Speech" className={styles["tag-list-item"]}>
                <Tag name="Speech" tagType="speech-tag" icon={<SpeechIcon color="var(--speech-text)" className={styles["icon"]}/>}/>
            </li> : null}
            {vision ? <li key="Vision" className={styles["tag-list-item"]}>
                <Tag name="Vision" tagType="vision-tag" icon={<EyeIcon color="var(--visual-text)" className={styles["icon"]}/>}/>
            </li> : null}
        </ul>
    );
}
export default DisabilityTags;