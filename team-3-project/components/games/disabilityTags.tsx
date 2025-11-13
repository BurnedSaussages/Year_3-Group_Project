import {GameOverview} from "@/app/lib/definitions";
import React from "react";
import styles from "@/styles/games.module.css";
import Tag from "@/components/games/tag";
import BrainIcon from "@/components/icons/brainIcon";
import EarIcon from "@/components/icons/earIcon";
import HandIcon from "@/components/icons/handIcon";
import SpeechIcon from "@/components/icons/speechIcon";
import EyeIcon from "@/components/icons/eyeIcon";

interface DisabilityTagsProps { game: GameOverview }
const DisabilityTags: React.FC<DisabilityTagsProps> = ({game}) => {
    return (
        <ul className={styles["tag-list"]}>
            {game.cognitive_accessible ? <li key="Cognitive" className={styles["tag-list-item"]}>
                <Tag name="Cognitive" tagType="cognitive-tag" icon={<BrainIcon color="var(--cognitive)" className={styles["icon"]}/>}/>
            </li> : null}
            {game.hearing_accessible ? <li key="Hearing" className={styles["tag-list-item"]}>
                <Tag name="Hearing" tagType="hearing-tag" icon={<EarIcon color="var(--hearing)" className={styles["icon"]}/>}/>
            </li> : null}
            {game.motor_accessible ? <li key="Motor" className={styles["tag-list-item"]}>
                <Tag name="Motor" tagType="motor-tag" icon={<HandIcon color="var(--mobility)" className={styles["icon"]}/>}/>
            </li> : null}
            {game.speech_accessible ? <li key="Speech" className={styles["tag-list-item"]}>
                <Tag name="Speech" tagType="speech-tag" icon={<SpeechIcon color="var(--speech)" className={styles["icon"]}/>}/>
            </li> : null}
            {game.vision_accessible ? <li key="Vision" className={styles["tag-list-item"]}>
                <Tag name="Vision" tagType="vision-tag" icon={<EyeIcon color="var(--visual)" className={styles["icon"]}/>}/>
            </li> : null}
        </ul>
    );
}
export default DisabilityTags;