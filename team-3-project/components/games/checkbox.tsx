import styles from "@/styles/games.module.css";
import {toSentenceCase} from "@/app/lib/utils/toSentenceCase";

/**
 * Props for the Checkbox component
 */
interface CheckboxProps { value: string; checked: boolean; setChecked: any}

/**
 * Checkbox for the FilterBox component, used to dynamically update the search results based on the
 * disability/disabilities filtered
 * @param {string} value - name, id, and text of the checkbox
 * @param {boolean} checked - the state variable connected to the checkbox
 * @param {any} setChecked - the setter for the state variable connected to the checkbox
 * @returns rendered Checkbox component
 * @example
 * // returns a Checkbox with the name and id "vision-checkbox" and the label "Vision" that uses the
 * // visionChecked state variable to control if the checkbox is checked
 * <Checkbox value="vision" checked={visionChecked} setChecked={setVisionChecked}"/>
 */
export default function Checkbox({value, checked, setChecked}: CheckboxProps) {
    return (
        <div className={styles["checkbox"]}>
            <input type="checkbox" id={`${value}-checkbox`} name={`${value}-checkbox`} checked={checked}
                   onChange={(e) => setChecked(e.target.checked)}/>
            <label htmlFor={`${value}-checkbox`}>{toSentenceCase(value)}</label>
        </div>
    );
}

// rewrote the component from scratch myself, but used the following sources earlier in development
// isChecked replaced with this from:
// https://hackernoon.com/how-to-set-a-default-checkbox-value-in-react
// isChecked and setIsChecked and checkHandler from:
// https://dev.to/collegewap/how-to-work-with-checkboxes-in-react-44bc?comments_sort=latest
// e => checkHandler() from:
// https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable