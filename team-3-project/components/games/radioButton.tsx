import styles from "@/styles/games.module.css";

/**
 * Props for the RadioButton component
 */
interface RadioButtonProps { value: string; group: string; checked: boolean; onChange: any; text?: string}

/**
 * Radio button for the FilterBox component, used to dynamically update the search results based on the platform
 * filtered
 * @param {string} value - name, id, and text (if not otherwise set) of the radio button
 * @param {string} group - name of the radio button group
 * @param {boolean} checked - if the radio button is selected by default
 * @param {any} onChange - function to change to state variable connected to the radio button group
 * @param {string?} [text=value] - text of the radio button to display to the user (if the label should be different to
 * the value)
 * @returns rendered RadioButton component
 * @example
 * // returns a RadioButton in the platform group that represents iOS/Apple
 * <RadioButton value="ios" group="platform" checked={false} onChange={setPlatform} text="iOS"/>
 */
export default function RadioButton({value, group, checked, onChange, text=value}: RadioButtonProps) {
    return (
        <div className={styles["radio-button"]}>
            <input type="radio" name={group} value={value} id={`${value}-${group}-radio`} checked={checked}
                   onChange={() => onChange(value)}/>
            <label htmlFor={`${value}-${group}-radio`}>{text}</label>
        </div>
    )
}