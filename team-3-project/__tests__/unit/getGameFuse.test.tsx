import {getGameFuse} from "@/app/lib/utils/getGameFuse";
import {mockGames} from "@/app/lib/mockData";

test("getGameFuse() returns accurate search", () => {
    const gameFuse = getGameFuse(mockGames);
    expect(gameFuse.search("game b")[0].item.id).toBe(2);
});