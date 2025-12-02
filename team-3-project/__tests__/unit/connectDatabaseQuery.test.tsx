import {connectDatabaseQuery} from "@/app/lib/utils/connectDatabaseQuery";


test("connectDatabaseQuery() adds 'WHERE' to initial query", () => {
    expect(connectDatabaseQuery("SELECT * FROM game_overviews", "title LIKE ?"))
        .toBe("SELECT * FROM game_overviews WHERE title LIKE ?");
});

test("connectDatabaseQuery() adds 'AND' to longer query", () => {
    expect(connectDatabaseQuery(
        "SELECT * FROM game_overviews WHERE vision_accessible = TRUE",
        "hearing_accessible = TRUE"))
        .toBe("SELECT * FROM game_overviews WHERE vision_accessible = TRUE AND hearing_accessible = TRUE");
});