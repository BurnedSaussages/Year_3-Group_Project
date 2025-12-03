import {toSentenceCase} from "@/app/lib/utils/toSentenceCase";

test("toSentenceCase() turns 'vision' into 'Vision'", () => {
    expect(toSentenceCase("vision")).toBe("Vision");
});

test("toSentenceCase() turns 'PUZZLE' into 'Puzzle'", () => {
    expect(toSentenceCase("PUZZLE")).toBe("Puzzle");
});

test("toSentenceCase() turns 'Android' into 'Android'", () => {
    expect(toSentenceCase("Android")).toBe("Android");
});

test("toSentenceCase() turns 'h' into 'h'", () => {
    expect(toSentenceCase("h")).toBe("h");
});

test("toSentenceCase() turns '' into ''", () => {
    expect(toSentenceCase("")).toBe("");
});