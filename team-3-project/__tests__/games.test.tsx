import {render, screen, waitFor} from "@testing-library/react";
import GamePageContent from "@/components/games/gamePageContent";
import {mockGames} from "@/app/lib/mockData";
import userEvent from "@testing-library/user-event";
import ModalDialog from "@/components/games/modalDialog";
import React, {useRef} from "react";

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

const defaultProps = {
    results: mockGames,
    searchFilter: "",
    disabilityFilter: "",
    genreFilter: "",
    platformFilter: "",
    sort: "rating",
    isAdmin: "",
};

// const ref = useRef(null);

describe("Games Page behaviour", () => {
    beforeEach(() => {
        mockPush.mockClear();
    });

    test("GamePageContent renders '[all] results found' (using mock data)", () => {
        render(<GamePageContent {...defaultProps}/>);
        expect(screen.getByText(mockGames.length.toString() + " results found")).toBeInTheDocument();
    });

    test("GamePageContent filters by genre (using mock data)", async () => {
        render(<GamePageContent {...defaultProps}/>);
        const genreFilter = screen.getByText("Any Genre");
        await userEvent.click(genreFilter);
        await waitFor(async () => {
            expect(screen.getByText("Action")).toBeInTheDocument();
            const actionFilter = screen.getByText("Action");
            await userEvent.click(actionFilter);
            await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/games?genre=action&sort=rating"));
        });
    });

    test("GamePageContent filters by platform (using mock data)", async () => {
        render(<GamePageContent {...defaultProps}/>);
        const androidFilter = screen.getByLabelText("Android");
        await userEvent.click(androidFilter);
        await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/games?platform=android&sort=rating"));
    });

    test("GamePageContent sorts by recent (using mock data)", async () => {
        render(<GamePageContent {...defaultProps}/>);
        const sort = screen.getByText("Highly Rated");
        await userEvent.click(sort);
        await waitFor(async () => {
            expect(screen.getByText("Recently Added")).toBeInTheDocument();
            const recentSort = screen.getByText("Recently Added");
            await userEvent.click(recentSort);
            await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/games?sort=recent"));
        });
    });

    test("GamePageContent clears all filters (using mock data)", async () => {
        render(<GamePageContent results={mockGames} searchFilter="game" disabilityFilter="vision" genreFilter="puzzle"
                                platformFilter="ios" sort="rating" isAdmin=""/>);
        const clearButton = screen.getByText("Clear Filters");
        await userEvent.click(clearButton);
        await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/games?sort=rating"));
    });

    test("GamePageContent filters by platform AND SEARCH (using mock data)", async () => {
        render(<GamePageContent {...defaultProps}/>);
        const androidFilter = screen.getByLabelText("Android");
        const searchInput = screen.getByPlaceholderText("Game title...");
        await userEvent.type(searchInput, "games");
        await userEvent.click(androidFilter);
        await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/games?query=games&platform=android&sort=rating"));
    });

    test("ModalDialog is open", () => {
        const ref = React.createRef();
        render(<ModalDialog isOpen={true} onClose={() => console.log("test")} ref={ref}><p>Example Modal</p></ModalDialog>);
        expect(screen.getByText("Example Modal")).toBeInTheDocument();
    });
});