import React from "react";
import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import GameDetailsContent from "@/components/games/details-page/gameDetailsContent";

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
const mockUsePathname = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockUsePathname(),
}));

jest.mock("react-speech-recognition", () => ({
  __esModule: true,
  default: {
    startListening: jest.fn(),
    stopListening: jest.fn(),
  },
  useSpeechRecognition: jest.fn(() => ({ browserSupportsSpeechRecognition: false })),
}));

beforeEach(() => {
  mockPush.mockClear();
  mockUsePathname.mockClear();

  global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ reviews: [], total_count: 0 }),
      })
  ) as jest.Mock;
});

const mockGameData = {
  game_id: 1,
  title: 'A Blind Legend',
  developer: 'Dowino',
  description: 'An action-adventure audio game designed for blind and visually impaired players.',
  date_released: '2015-10-22',
  date_added: '2024-01-01',
  thumbnail: 'blind-legend.png',
  categories: 'Action, Adventure',
  apple_link: 'https://apps.apple.com/blind-legend',
  google_link: 'https://play.google.com/blind-legend',
  vision_accessible: true,
  hearing_accessible: false,
  speech_accessible: true,
  motor_accessible: true,
  cognitive_accessible: false,
  vision_rating: 4.5,
  hearing_rating: null,
  speech_rating: 4.0,
  motor_rating: 3.5,
  cognitive_rating: null,
  overall_rating: 4.0,
  vision_review_count: 10,
  hearing_review_count: 0,
  speech_review_count: 8,
  motor_review_count: 6,
  cognitive_review_count: 0,
  total_review_count: 20,
  tags: ['Audio-based', 'Story-rich'],
};

describe("Game Page Admin Behavior", () => {
  test("renders Edit button when on admin route", async () => {
    mockUsePathname.mockReturnValue("/admin/games/1");
    render(<GameDetailsContent gameData={mockGameData} gameId="1" />);

    const editButton = await screen.findByLabelText("Edit this game");
    expect(editButton).toBeInTheDocument();
  });

  test("does not render Edit button when not on admin route", async () => {
    mockUsePathname.mockReturnValue("/games/1");
    render(<GameDetailsContent gameData={mockGameData} gameId="1" />);

    await waitFor(() => {
      expect(screen.queryByLabelText("Edit this game")).not.toBeInTheDocument();
    });
  });

  test("clicking Edit button navigates to /admin/games/[id]/edit when on admin route", async () => {
    mockUsePathname.mockReturnValue("/admin/games/1");
    render(<GameDetailsContent gameData={mockGameData} gameId="1" />);

    const editButton = await screen.findByLabelText("Edit this game");
    await userEvent.click(editButton);

    await waitFor(() =>
        expect(mockPush).toHaveBeenCalledWith(`/admin/games/1/edit`)
    );
  });
});