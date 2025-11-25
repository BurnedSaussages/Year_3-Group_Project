import React, {ChangeEvent, useState} from "react";
import styles from "@/styles/games.module.css";

/**
 * Props for the Checkbox component
 */
interface CheckboxProps {id: string; text: string, defaultChecked?: boolean}

// went through quite a few iterations for the implementation, using the following sources
// isChecked replaced with this from:
// https://hackernoon.com/how-to-set-a-default-checkbox-value-in-react
// isChecked and setIsChecked and checkHandler from:
// https://dev.to/collegewap/how-to-work-with-checkboxes-in-react-44bc?comments_sort=latest
// e => checkHandler() from:
// https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable
/**
 * Checkbox for the FilterBox component, used to dynamically update the search results by resubmitting the form each
 * time a filter is added/removed.
 * @param {string} id - name and id of the checkbox (back end)
 * @param {string} text - label of the the checkbox (front end)
 * @param {boolean} [defaultChecked=false] - if the checkbox is ticked when the page loads
 * @returns rendered Checkbox component
 * @example
 * // returns a Checkbox with the name and id "visionCheckbox" and the label "Vision" that is unchecked by default
 * <Checkbox id="visionCheckbox" text="Vision"/>
 */
const Checkbox: React.FC<CheckboxProps> = ({id, text, defaultChecked=false}) => {
    const [isChecked, setIsChecked] = useState(defaultChecked);
    const checkHandler = (e: ChangeEvent<HTMLInputElement>) => {
        setIsChecked(e.target.checked);
        e.currentTarget.form?.requestSubmit();
    }
    return (
        <div className={styles["checkbox"]}>
            <input type="checkbox" id={id} name={id} defaultChecked={defaultChecked} onChange={e => checkHandler(e)}/>
            <label htmlFor={id}>{text}</label>
        </div>
    );
}
export default Checkbox;