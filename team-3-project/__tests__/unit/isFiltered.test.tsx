import {isFiltered} from "@/app/lib/utils/isFiltered";

test("isFiltered() returns true", () => {
    expect(isFiltered("vision", "hearing+vision")).toBe(true);
});

test("isFiltered() returns false", () => {
    expect(isFiltered("cognitive", "hearing+vision")).toBe(false);
});