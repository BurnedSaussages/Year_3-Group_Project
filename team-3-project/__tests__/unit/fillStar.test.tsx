import {fillStar} from "@/app/lib/utils/fillStar";

test("fillStar() returns 'filled'", () => {
    expect(fillStar(3.8, 3)).toBe("filled");
});

test("fillStar() returns 'half'", () => {
    expect(fillStar(3.8, 4)).toBe("half");
});

test("fillStar() returns 'empty'", () => {
    expect(fillStar(3.8, 5)).toBe("empty");
});