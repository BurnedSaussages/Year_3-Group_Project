/**
 * Creates a single list of tags for the GameTags component to iterate over
 * @param {string?} gameCategories - names of categories from the database
 * @param {string?} gameTags - names of accessibility/other tags from the database
 * @returns {string[][]} tags - a list of each tag, including the tag's name and what style to apply to it
 * @example
 * // returns [["Puzzle", "category-tag", ""], ["Colourblind-friendly", "other-tag", ""], ["Singleplayer", "other-tag", ""]]
 * getTagsList("Puzzle", "Colourblind-friendly, Singleplayer");
 */
export function getTagsList(gameCategories?: string, gameTags?: string): string[][] {
    let tags: string[][] = [];
    if (gameCategories != null && gameCategories != "") {
        gameCategories.split(",").map((name: string) => {
            tags.push([name, "category-tag", ""]);
        });
    }
    if (gameTags != null && gameTags != "") {
        gameTags.split(",").map((name: string) => {
            tags.push([name, "other-tag", ""]);
        });
    }
    return tags;
}