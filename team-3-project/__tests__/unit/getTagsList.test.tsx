import {getTagsList} from "@/app/lib/utils/getTagsList";

test("getTagsList() returns no tags", () => {
    expect(getTagsList("", "")).toStrictEqual([]);
});

test("getTagsList() returns category tag", () => {
    expect(getTagsList("puzzle", ""))
        .toStrictEqual([["puzzle", "category-tag", ""]]);
});

test("getTagsList() returns other tag", () => {
    expect(getTagsList("", "multiplayer"))
        .toStrictEqual([["multiplayer", "other-tag", ""]]);
});

test("getTagsList() returns category and other tag", () => {
    expect(getTagsList("puzzle", "multiplayer"))
        .toStrictEqual([["puzzle", "category-tag", ""], ["multiplayer", "other-tag", ""]]);
});

test("getTagsList() returns multiple category and other tags", () => {
    expect(getTagsList("puzzle,racing", "multiplayer,offline"))
        .toStrictEqual([["puzzle", "category-tag", ""], ["racing", "category-tag", ""],
            ["multiplayer", "other-tag", ""], ["offline", "other-tag", ""]]);
});