import { render, screen, fireEvent } from "@testing-library/react";
import FavouriteSearch from "../components/favourites/search";

jest.mock("../components/favourites/grid", () => () => <div data-testid="grid" />);

describe("FavouriteSearch", () => {
  const props = {
    games: [],
    categories: [{ category_id: 1, name: "Puzzle" }],
    accessibility: [{ accessibility_id: 1, name: "Visual Impairment" }],
    tags: [{ tag_id: 1, name: "Indie" }],
    userId: 1,
    deleted: 0,
    setDeleted: jest.fn(),
  };

  it("renders filter buttons", () => {
    render(<FavouriteSearch {...props} />);

    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Accessibility")).toBeInTheDocument();
    expect(screen.getByText("Tags")).toBeInTheDocument();
    expect(screen.getByText("Platform")).toBeInTheDocument();
    expect(screen.getByText("Sort")).toBeInTheDocument();
  });

  it("search input updates on typing", () => {
    render(<FavouriteSearch {...props} />);

    const input = screen.getByPlaceholderText("Search your saved games...");
    fireEvent.change(input, { target: { value: "maze" } });

    expect(input).toHaveValue("maze");
  });
});
