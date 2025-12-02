import {Option} from "@/components/games/gamePageContent";
import {getSelectOption} from "@/app/lib/utils/getSelectOption";

const sortOptions: Array<Option> = [
    {value: "rating", label: "Highly Rated"},
    {value: "reviews", label: "Most Reviewed"},
    {value: "recent", label: "Recently Added"},
    {value: "a-z", label: "A to Z"},
    {value: "z-a", label: "Z to A"}
];

const genreOptions: Array<Option> = [
    {value: "", label: "Any Genre"},
    {value: "puzzle", label: "Puzzle"},
    {value: "word", label: "Word"}
]

test("getSelectOption() returns option by value", () => {
    expect(getSelectOption("recent", sortOptions)).toBe(sortOptions[2]);
});

test("getSelectOption() returns option by label", () => {
    expect(getSelectOption("Z to A", sortOptions)).toBe(sortOptions[4]);
});

test("getSelectOption() returns default option", () => {
    expect(getSelectOption("NOT IN LIST", genreOptions)).toBe(genreOptions[0]);
});