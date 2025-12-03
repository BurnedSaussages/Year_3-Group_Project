import { render, screen, fireEvent } from "@testing-library/react";
import HeroSection from "@/components/home/heroSection";
import GameSection, { Game } from "@/components/home/gameSection";
import GameCard from "@/components/home/gameCard";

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

// Mock data for games
const mockGames: Game[] = [
  { id: 1, title: "Game A", description: "Desc A", image: "game-a.png" },
  { id: 2, title: "Game B", description: "Desc B", image: "game-b.png" },
];

describe("HomePage components", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders HeroSection with search input and filter buttons", () => {
    render(<HeroSection />);
    expect(screen.getByPlaceholderText("Search for accessible games...")).toBeInTheDocument();
    expect(screen.getByText("Visual")).toBeInTheDocument();
    expect(screen.getByText("Hearing")).toBeInTheDocument();
    expect(screen.getByText("Mobility")).toBeInTheDocument();
    expect(screen.getByText("Cognitive")).toBeInTheDocument();
    expect(screen.getByText("Speech")).toBeInTheDocument();
  });

  it("navigates correctly when filter buttons are clicked", () => {
    render(<HeroSection />);
    fireEvent.click(screen.getByText("Visual"));
    expect(mockPush).toHaveBeenCalledWith("/games?query=&disability=Vision");

    fireEvent.click(screen.getByText("Speech"));
    expect(mockPush).toHaveBeenCalledWith("/games?query=&disability=Speech");
  });

  it("calls push with search query on Enter or Search button", () => {
    render(<HeroSection />);
    const input = screen.getByPlaceholderText("Search for accessible games...");

    fireEvent.change(input, { target: { value: "puzzle" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(mockPush).toHaveBeenCalledWith("/games?query=puzzle");

    fireEvent.change(input, { target: { value: "adventure" } });
    fireEvent.click(screen.getByText("Search"));
    expect(mockPush).toHaveBeenCalledWith("/games?query=adventure");
  });

  it("renders GameSection with games and 'View All' button", () => {
    render(
      <GameSection
        icon={<div>Icon</div>}
        iconBg="icon-bg"
        title="Test Section"
        viewAllColor="view-all"
        type="Visual"
        games={mockGames}
      />
    );

    expect(screen.getByText("Test Section")).toBeInTheDocument();
    expect(screen.getByText("Game A")).toBeInTheDocument();
    expect(screen.getByText("Game B")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("view all Test Section"));
    expect(mockPush).toHaveBeenCalledWith("/games?filter=Visual");
  });

  it("renders GameCard with correct href and content", () => {
    render(<GameCard id={1} title="Game A" description="Desc A" image="game-a.png" />);
    const cardLink = screen.getByRole("link") as HTMLAnchorElement;
    expect(cardLink).toHaveAttribute("href", "/games/1");
    expect(screen.getByText("Game A")).toBeInTheDocument();
    expect(screen.getByText("Desc A")).toBeInTheDocument();
    expect(screen.getByAltText("Game A game thumbnail")).toBeInTheDocument();
  });
});