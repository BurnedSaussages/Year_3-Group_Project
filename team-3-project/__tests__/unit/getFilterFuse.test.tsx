import {getFilterFuse} from "@/app/lib/utils/getFilterFuse";

test("getFilterFuse() returns accurate search", () => {
    function setPlaceholder() {}
    const filterFuse = getFilterFuse(
        ["Vision", "Hearing", "Motor"], [setPlaceholder, setPlaceholder, setPlaceholder]
    );
    expect(filterFuse.search("here ring")[0].item.name).toBe("Hearing");
});