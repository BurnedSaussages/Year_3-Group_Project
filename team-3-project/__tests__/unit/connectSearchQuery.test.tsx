import {connectSearchQuery} from "@/app/lib/utils/connectSearchQuery";

test("connectSearchQuery() adds '?' to empty string", () => {
    expect(connectSearchQuery("", "sort=rating"))
        .toBe("?sort=rating");
});

test("connectSearchQuery() adds '?' to plain URL", () => {
    expect(connectSearchQuery("/games", "query=shrek"))
        .toBe("/games?query=shrek");
});

test("connectSearchQuery() adds '&' to filter query", () => {
    expect(connectSearchQuery("?disability=hearing", "genre=puzzle"))
        .toBe("?disability=hearing&genre=puzzle");
});

test("connectSearchQuery() adds '&' to complicated filter URL", () => {
    expect(connectSearchQuery("/admin/games?disability=vision+motor&platform=ios", "sort=a-z"))
        .toBe("/admin/games?disability=vision+motor&platform=ios&sort=a-z");
});