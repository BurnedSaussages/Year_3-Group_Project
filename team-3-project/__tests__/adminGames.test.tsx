import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import GamePageContent from "../components/games/gamePageContent";
import { mockGames } from "../app/lib/mockData";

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
const mockReplace = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
}));

jest.mock("react-speech-recognition", () => ({
  useSpeechRecognition: jest.fn(() => ({ browserSupportsSpeechRecognition: false })),
  default: { startListening: jest.fn() },
}));

jest.mock("@/components/games/filterBox", () => ({
  __esModule: true,
  default: () => <div data-testid="filter-box"></div>,
  addSearchQueryConnector: jest.fn((url) => url + (url.includes("?") ? "&" : "?")),
}));

jest.mock("@/components/games/resultsList", () => ({
  __esModule: true,
  default: () => <div data-testid="results-list"></div>,
}));

jest.mock("@/components/games/modalDialog", () => ({
  __esModule: true,
  default: React.forwardRef<HTMLDivElement, any>((props, ref) => (
    <div data-testid="modal" ref={ref}>
      {props.children}
    </div>
  )),
}));

jest.mock("focus-trap-react", () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>,
}));

const disabilities = ["Cognitive", "Hearing", "Motor", "Speech", "Vision"];

const defaultProps = {
  results: mockGames,
  searchFilter: "",
  disabilityFilter: "",
  genreFilter: "",
  platformFilter: "",
  sort: "rating",
  isAdmin: "",
};

describe("GamePageContent — Admin behavior", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
  });

  test("renders Add button when isAdmin='/admin'", () => {
    render(<GamePageContent {...defaultProps} isAdmin="/admin" />);
    expect(screen.getByLabelText("Add new game")).toBeInTheDocument();
  });

  test("does not render Add button when isAdmin=''", () => {
    render(<GamePageContent {...defaultProps} />);
    expect(screen.queryByLabelText("Add new game")).not.toBeInTheDocument();
  });

  test("clicking a game item navigates to /games/[id] when isAdmin=''", async () => {
    render(<GamePageContent results={mockGames} isAdmin="" searchFilter="" disabilityFilter="" genreFilter="" platformFilter="" sort=""/>);
    const gameItem = screen.getByText(mockGames[0].title);
    await userEvent.click(gameItem);

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(`/games/${mockGames[0].game_id}`)
    );
  });

  test("clicking a game item navigates to /games/[id] when isAdmin='/admin'", async () => {
    render(<GamePageContent results={mockGames} isAdmin="/admin" searchFilter="" disabilityFilter="" genreFilter="" platformFilter="" sort=""/>);
    const gameItem = screen.getByText(mockGames[0].title);
    await userEvent.click(gameItem);

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(`/admin/games/${mockGames[0].game_id}`)
    );
  });

  test("clicking Add button navigates to /admin/games/add", async () => {
    render(<GamePageContent {...defaultProps} isAdmin="/admin" />);

    const addButton = screen.getByLabelText("Add new game");
    await userEvent.click(addButton);

    expect(mockPush).toHaveBeenCalledWith("/admin/games/add");
  });
  
  test.each(disabilities)(
    "clicking %s filter navigates to correct page",
    async (disability) => {
      render(<GamePageContent results={mockGames} isAdmin="" searchFilter="" disabilityFilter="" genreFilter="" platformFilter="" sort="rating"/>);
      const checkbox = screen.getByLabelText(disability);
      await userEvent.click(checkbox);

      await waitFor(() =>
        expect(mockPush).toHaveBeenCalledWith(
          `/games?disability=${disability.toLowerCase()}&sort=rating`
        )
      );
    }
  );
});
