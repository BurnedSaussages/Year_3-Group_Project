import React from "react";
import userEvent from "@testing-library/user-event";
import { render, screen, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import Page from "@/app/games/[game_id]/page";
import { mockGames } from "@/app/lib/mockData";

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
// // https://github.com/amannn/next-intl/discussions/331
const mockUsePathname = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useParams: () => ({ game_id: "1" }),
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
      json: () => Promise.resolve(mockGames[0]),
    })
  ) as jest.Mock;
});

describe("Game Page Admin Behavior", () => {
  test("renders Edit button when on admin route", async () => {
    mockUsePathname.mockReturnValue("/admin/games/1");
    await act(async () => {
      render(<Page />);
    });

    const editButton = await screen.findByLabelText("Edit this game");
    expect(editButton).toBeInTheDocument();
  });

  test("does not render Edit button when not on admin route", async () => {
    await act(async () => {
      mockUsePathname.mockReturnValue("/games/1");
    });

    await act(async () => {
      render(<Page />);
    });

    await waitFor(() => {
      expect(screen.queryByLabelText("Edit this game")).not.toBeInTheDocument();
    });
  });

  test("clicking Edit button navigates to /admin/games/[id]/edit when on admin route", async () => {
    mockUsePathname.mockReturnValue("/admin/games/1");

    await act(async () => {
      render(<Page />);
    });

    const editButton = await screen.findByLabelText("Edit this game");
    await userEvent.click(editButton);

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(`/admin/games/${mockGames[0].game_id}/edit`)
    );
  });
});
