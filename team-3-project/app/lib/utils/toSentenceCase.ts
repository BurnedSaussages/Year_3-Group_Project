/**
 * Utility function to make the first letter in a string uppercase and the rest of the letters lowercase. Mostly used to
 * turn the lowercase filter name into a format presentable for the user
 * @param {string} words - the string to turn into sentence case
 * @returns {string} the uppercase first letter and lowercase other letters as a single string
 * @example
 * // returns "Vision"
 * toSentenceCase("vision");
 */
export function toSentenceCase(words: string): string {
    if (words.length<=1) { return words; }
    let x = words.slice(0, 1).toUpperCase();
    let y = words.slice(1).toLowerCase();
    return x+y;
}