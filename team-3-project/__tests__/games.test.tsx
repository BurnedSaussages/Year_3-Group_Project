import {render, screen, waitFor} from "@testing-library/react";
import GamePageContent from "@/components/games/gamePageContent";
import {mockGames} from "@/app/lib/mockData";
import userEvent from "@testing-library/user-event";

beforeAll(() => {
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn(),
        })),
    });
});

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}));

describe("Games Page behaviour", () => {
    beforeEach(() => {
        mockPush.mockClear();
    });

    test("GamePageContent renders '[all] results found' (using mock data)", () => {
        render(<GamePageContent results={mockGames} searchFilter="" disabilityFilter="" genreFilter="" platformFilter="" sort="rating" isAdmin=""/>);
        expect(screen.getByText(mockGames.length.toString() + " results found")).toBeInTheDocument();
    });

    // test("GamePageContent performs search (using mock data)", async () => {
    //     render(<GamePageContent results={mockGames} searchFilter="" disabilityFilter="" genreFilter="" platformFilter="" sort="rating" isAdmin=""/>);
    //     const searchInput = screen.getByPlaceholderText("Game title...");
    //     await userEvent.type(searchInput, "game");
    //
    //     await waitFor(() => expect(mockPush).toHaveBeenCalledWith(`/games?query=game&sort=rating`));
    //     // expect(screen.getByText(mockGames.length.toString() + " results found")).toBeInTheDocument();
    // });
});