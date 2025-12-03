import Fuse from "fuse.js";

/**
 * Utility type to get the filter's controller from a Fuse.js search
 */
type DisabilityCheckboxSetter = { name: string; setter: any; }

/**
 * Creates a Fuse instance to return the checkbox id for a specific filter, using the list of disabilities to create a
 * list of filter names and checkboxes, with the custom FilterCheckboxID type defined at the top of the page.
 *
 * This is needed because the voice recognition kept thinking I was saying "here ring" instead of "hearing"
 * @param {string[]} disabilities - the list of disability categories
 * @param {any[]} setters - state setters
 * @returns {Fuse<DisabilityCheckboxSetter>} the Fuse instance that applyFilter() will use to tick the right checkbox
 */
export function getFilterFuse(disabilities: string[], setters: any[]): Fuse<DisabilityCheckboxSetter> {
    let filters: DisabilityCheckboxSetter[] = [];
    for (let i in disabilities) {
        filters.push({name: disabilities[i], setter: setters[i]});
    }
    return new Fuse<DisabilityCheckboxSetter>(filters, {keys: ["name"], threshold: 0.4});
}