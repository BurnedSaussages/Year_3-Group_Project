import {render, screen} from "@testing-library/react";
import GameTags from "@/components/games/tags/gameTags";

test("GameTags is created successfully", () => {
    render(<GameTags gameCategories="Action,Adventure" gameTags="Multiplayer"/>);
    expect(screen.getByText("Action")).toBeInTheDocument();
})