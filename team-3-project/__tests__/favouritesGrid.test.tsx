import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import FavouriteGrid from "@/components/favourites/grid";
import { mockGames } from "@/app/lib/mockData";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

global.fetch = jest.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({ success: true }),
  })
) as any;

describe("FavouriteGrid", () => {
  it("renders a game", () => {
    render(
      <FavouriteGrid
        games={mockGames}
        selectedCategories={[]}
        selectedAccessibility={[]}
        selectedTags={[]}
        searchQuery=""
        sortOption="A–Z"
        platformOption="Either"
        userId={1}
        deleted={0}
        setDeleted={jest.fn()}
      />
    );

    expect(screen.getByText("Game A")).toBeInTheDocument();
  });

  it("filters game by search", () => {
    render(
      <FavouriteGrid
        games={mockGames}
        selectedCategories={[]}
        selectedAccessibility={[]}
        selectedTags={[]}
        searchQuery="zzz"
        sortOption="A–Z"
        platformOption="Either"
        userId={1}
        deleted={0}
        setDeleted={jest.fn()}
      />
    );

    expect(screen.queryByText("Game A")).not.toBeInTheDocument();
    expect(screen.getByText("No games match your filters.")).toBeInTheDocument();
  });

  it("unlikes a game and removes it from the list", async () => {
    const setDeleted = jest.fn();

    render(
      <FavouriteGrid
        games={mockGames}
        selectedCategories={[]}
        selectedAccessibility={[]}
        selectedTags={[]}
        searchQuery=""
        sortOption="A–Z"
        platformOption="Either"
        userId={1}
        deleted={0}
        setDeleted={setDeleted}
      />
    );

    const unlikeButton = screen.getByLabelText("Unlike Game A");
    fireEvent.click(unlikeButton);

    await waitFor(() => {
        expect(setDeleted).toHaveBeenCalled();
      });
});

it("routes to the game page when game card 1 is clicked", () => {
    render(
      <FavouriteGrid
        games={mockGames}
        selectedCategories={[]}
        selectedAccessibility={[]}
        selectedTags={[]}
        searchQuery=""
        sortOption="A–Z"
        platformOption="Either"
        userId={1}
        deleted={0}
        setDeleted={jest.fn()}
      />
    );
  
    const gameCard = screen.getByText("Game A").closest("div");
    fireEvent.click(gameCard!);
  
    expect(mockPush).toHaveBeenCalledWith("/games/1");
  });  

  it("routes to the game page when game card 2 is clicked", () => {
    render(
      <FavouriteGrid
        games={mockGames}
        selectedCategories={[]}
        selectedAccessibility={[]}
        selectedTags={[]}
        searchQuery=""
        sortOption="A–Z"
        platformOption="Either"
        userId={1}
        deleted={0}
        setDeleted={jest.fn()}
      />
    );
  
    const gameCard = screen.getByText("Game B").closest("div");
    fireEvent.click(gameCard!);
  
    expect(mockPush).toHaveBeenCalledWith("/games/2");
  });  

});
