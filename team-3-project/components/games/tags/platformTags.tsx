import React from "react";
import Tag from "@/components/games/tags/tag";
import styles from "@/styles/games.module.css";

/**
 * Props for the PlatformTags component
 */
interface PlatformTagsProps { appleAvailable: boolean; googleAvailable: boolean }

/**
 * Displays the "iOS" and "Android" tags at the top right of each SearchResult (hidden on mobile). These Tags don't have
 * any icons, but they could be added in the future.
 * @param {GameOverview} game - the game overview from the database
 * @param {boolean} game.appleAvailable - if there's a link to Apple App Store in the database
 * @param {boolean} game.googleAvailable - if there's a link to Google Play Store in the database
 * @returns a horizontal list of Tags
 * @example
 * // returns the iOS tag
 * <PlatformTags apple_available={true} google_available={false} />
 */
const PlatformTags: React.FC<PlatformTagsProps> = ({ appleAvailable, googleAvailable }) => {
    return (
        <ul className={styles["tag-list"]}>
            {/* https://limitlessneurolab.com/conditional-css-react-rendering-nextjs/#h-common-methods-for-conditional-rendering-in-react */}
            {googleAvailable ? <li key="Android" className={styles["tag-list-item"]}>
                <Tag name="Android" tagType="android-tag" icon=""/>
            </li> : null}
            {appleAvailable ? <li key="iOS" className={styles["tag-list-item"]}>
                <Tag name="iOS" tagType="ios-tag" icon=""/>
            </li> : null}
        </ul>
    );
}
export default PlatformTags;