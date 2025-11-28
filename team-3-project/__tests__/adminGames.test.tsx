// __tests__/adminGames.test.tsx
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GamePageContent from "../components/games/gamePageContent";
import { mockGames } from "../app/lib/mockData";
import "@testing-library/jest-dom";
import Page from "@/app/games/[game_id]/page";

// Mock matchMedia (for any responsive components)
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

// Mock SpeechRecognition
jest.mock("react-speech-recognition", () => ({
  useSpeechRecognition: jest.fn(() => ({ browserSupportsSpeechRecognition: false })),
  default: { startListening: jest.fn() },
}));

// Disability filters for test.each
const disabilities = ["Cognitive", "Hearing", "Motor", "Speech", "Vision"];

describe("GamePageContent Admin behavior", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  test("renders Add button when isAdmin='/admin'", () => {
    render(<GamePageContent results={mockGames} isAdmin="/admin" />);
    expect(screen.getByLabelText("Add new game")).toBeInTheDocument();
  });

  test("does not render Add button when isAdmin=''", () => {
    render(<GamePageContent results={mockGames} isAdmin="" />);
    expect(screen.queryByLabelText("Add new game")).not.toBeInTheDocument();
  });

  test("clicking a game item navigates to /games/[id] when isAdmin=''", async () => {
    render(<GamePageContent results={mockGames} isAdmin="" />);
    const gameItem = screen.getByText(mockGames[0].title);
    await userEvent.click(gameItem);
  
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(`/games/${mockGames[0].game_id}`)
    );
  });

  test("clicking a game item navigates to /games/[id] when isAdmin='/admin'", async () => {
    render(<GamePageContent results={mockGames} isAdmin="/admin" />);
    const gameItem = screen.getByText(mockGames[0].title);
    await userEvent.click(gameItem);
  
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(`/admin/games/${mockGames[0].game_id}`)
    );
  });
  
  test("clicking add button navigates", async () => {
    render(<GamePageContent results={mockGames} isAdmin="/admin" />);
    const addButton = screen.getByLabelText("Add new game");
    await userEvent.click(addButton);
  
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/admin/games/add")
    );
  });
  
  test.each(disabilities)(
    "clicking %s filter navigates to correct page",
    async (disability) => {
      render(<GamePageContent results={mockGames} isAdmin="" />);
      const checkbox = screen.getByLabelText(disability);
      await userEvent.click(checkbox);

      await waitFor(() =>
        expect(mockPush).toHaveBeenCalledWith(
          `/games?query=&disability=${disability.toLowerCase()}`
        )
      );
    }
  );
});
