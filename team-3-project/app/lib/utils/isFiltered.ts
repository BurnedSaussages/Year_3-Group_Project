/**
 * Checks if the filter provided is in the list of filters from the search URL, to determine if a checkbox should be
 * checked by default
 * @param {string} name - name of the filter to check
 * @param {string?} filter - which filters are applied from this filter's category (e.g. disability)
 * @returns {boolean} value of defaultChecked for the filter's checkbox
 * @example
 * // returns false
 * isFiltered("hearing", "cognitive+vision");
 */
export function isFiltered(name: string, filter?: string): boolean {
    return filter!=null && filter.toLowerCase().includes(name.toLowerCase());
}