import {Option} from "@/components/games/gamePageContent";

/**
 * Returns an option from selectOptions based on the string provided
 * (either from a click event changing the value or a voice command)
 * A select Option must always be selected, so it returns the first Option as a default ("rating", "Highly Rated")
 * @param {string} value - text matching either the label or value of a select Option
 * @param {Array<Option>} selectOptions - the array of options to check
 * @returns {Option}
 */
export function getSelectOption(value: string, selectOptions: Array<Option>): Option {
    value = value.toLowerCase();
    for (const option of selectOptions) {
        if (option.value == value || option.label.toLowerCase() == value) {
            return option;
        }
    }
    return selectOptions.at(0)!;
}