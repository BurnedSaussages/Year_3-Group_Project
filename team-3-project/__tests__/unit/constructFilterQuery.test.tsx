import {constructFilterQuery} from "@/app/lib/utils/constructFilterQuery";

test("constructFilterQuery() returns default query", () => {
    expect(constructFilterQuery("", "", "", "", ""))
        .toBe("SELECT * FROM game_overviews ORDER BY average_rating DESC;");
});

test("constructFilterQuery() returns search query", () => {
    expect(constructFilterQuery("shrek", "", "", "", ""))
        .toBe("SELECT * FROM game_overviews WHERE title LIKE ? ORDER BY average_rating DESC;");
});

test("constructFilterQuery() returns disability query", () => {
    expect(constructFilterQuery("", "vision", "", "", ""))
        .toBe("SELECT * FROM game_overviews WHERE vision_accessible = TRUE ORDER BY average_rating DESC;");
});

test("constructFilterQuery() returns multiple disability query", () => {
    expect(constructFilterQuery("", "cognitive+hearing", "", "", ""))
        .toBe("SELECT * FROM game_overviews WHERE cognitive_accessible = TRUE AND hearing_accessible = TRUE ORDER BY average_rating DESC;");
});

test("constructFilterQuery() returns genre query", () => {
    expect(constructFilterQuery("", "", "puzzle", "", ""))
        .toBe("SELECT * FROM game_overviews WHERE categories LIKE '%puzzle%' ORDER BY average_rating DESC;");
});

test("constructFilterQuery() returns ios platform query", () => {
    expect(constructFilterQuery("", "", "", "ios", ""))
        .toBe("SELECT * FROM game_overviews WHERE apple_available = TRUE ORDER BY average_rating DESC;");
});

test("constructFilterQuery() returns android platform query", () => {
    expect(constructFilterQuery("", "", "", "android", ""))
        .toBe("SELECT * FROM game_overviews WHERE google_available = TRUE ORDER BY average_rating DESC;");
});

test("constructFilterQuery() returns sort query", () => {
    expect(constructFilterQuery("", "", "", "", "a-z"))
        .toBe("SELECT * FROM game_overviews ORDER BY title ASC;");
});