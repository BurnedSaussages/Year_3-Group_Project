"use client";

import React from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import CloseIcon from "@/components/icons/closeIcon";
import styles from "@/styles/games.module.css";

interface SearchTagsProps { disability?: string }

const SearchTags: React.FC<SearchTagsProps> = ({disability}) => {
    const router = useRouter();
    function clearDisability(name: string) {
        if (disability?.includes(name)) {
            // substring regex replace from:
            // https://medium.com/@ryan_forrester_/remove-a-substring-from-a-string-in-javascript-9187f9902069
            const newDisability = disability?.replace(new RegExp(name, "gi"), "");
            router.push(`/games?query=disability=${newDisability}`);
        }
    }
    return (
        <ul className={styles["search-tags-container"]}>
            {disability?.length!>1 ? <li className={styles["clear-all-tags"]}><Link href="/games">Clear All</Link></li> : null}
            {disability?.includes("cognitive") ? <li className={styles["tag-list-item"]}>
                <ClearableTag name="Cognitive" tagType="cognitive-tag" doSomething={() => clearDisability("cognitive")}/></li> : null}
            {disability?.includes("hearing") ? <li className={styles["tag-list-item"]}>
                <ClearableTag name="Hearing" tagType="hearing-tag" doSomething={() => clearDisability("hearing")}/></li> : null}
            {disability?.includes("motor") ? <li className={styles["tag-list-item"]}>
                <ClearableTag name="Motor" tagType="motor-tag" doSomething={() => clearDisability("motor")}/></li> : null}
            {disability?.includes("speech") ? <li className={styles["tag-list-item"]}>
                <ClearableTag name="Speech" tagType="speech-tag" doSomething={() => clearDisability("speech")}/></li> : null}
            {disability?.includes("vision") ? <li className={styles["tag-list-item"]}>
                <ClearableTag name="Vision" tagType="vision-tag" doSomething={() => clearDisability("vision")}/></li> : null}
        </ul>
    );
}
export default SearchTags;

interface ClearableTagProps { name: string, tagType: string, doSomething: any }
const ClearableTag: React.FC<ClearableTagProps> = ({name, tagType, doSomething}) => {
    return <div className={`${styles["search-tag"]} ${styles[`${tagType}`]}`} onClick={doSomething}>
        <p className="inline float-left">{name}</p>
        <CloseIcon className={`${styles["close-icon"]} ${styles[`${tagType}`]}`}/>
    </div>;
}