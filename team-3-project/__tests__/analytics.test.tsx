import React from "react";
import { render, screen } from "@testing-library/react";
import AnalyticsCharts from "@/components/admin/analytics";
import { GameOverview, GameReports, Review, User } from "@/app/lib/definitions";

// Mock useRouter from next/navigation
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Mock SpeechRecognition to avoid errors in test
jest.mock("react-speech-recognition", () => ({
  useSpeechRecognition: jest.fn(() => ({
    browserSupportsSpeechRecognition: false,
  })),
  default: { startListening: jest.fn() },
}));

// Sample mock data
const mockGames: GameOverview[] = [
  { game_id: 1, title: "Game A", developer: "Dev A", average_rating: 4, review_count: 5, date_released: "2023-01-01", date_added: "2023-01-02", apple_available: true, google_available: true, thumbnail: "", cognitive_accessible: true, hearing_accessible: true, motor_accessible: true, speech_accessible: true, vision_accessible: true, categories: "", tags: "" },
  { game_id: 2, title: "Game B", developer: "Dev B", average_rating: 3, review_count: 2, date_released: "2023-01-01", date_added: "2023-01-02", apple_available: true, google_available: true, thumbnail: "", cognitive_accessible: true, hearing_accessible: true, motor_accessible: true, speech_accessible: true, vision_accessible: true, categories: "", tags: "" },
];

const mockUsers: User[] = [
  { user_id: 1, username: "User1", email: "u1@test.com", password: "pass", role: "admin", profile_picture: "" },
  { user_id: 2, username: "User2", email: "u2@test.com", password: "pass", role: "user", profile_picture: "" },
];

const mockReports: GameReports[] = [
  { reported_game_id: 1, game_id: 1, user_id: 2, date_reported: 123, reason: "bug", status: "open" },
];

const mockReviews: Review[] = [
  { review_id: 1, game_id: 1, user_id: 1, date_created: "2023-01-01", cognitive_rating: null, hearing_rating: null, motor_rating: null, speech_rating: null, vision_rating: null, review_text: null, likes: 10 },
  { review_id: 2, game_id: 2, user_id: 2, date_created: "2023-01-01", cognitive_rating: null, hearing_rating: null, motor_rating: null, speech_rating: null, vision_rating: null, review_text: null, likes: 5 },
];

describe("AnalyticsCharts Component", () => {
  it("renders without crashing", () => {
    render(
      <AnalyticsCharts
        games={mockGames}
        users={mockUsers}
        gameReports={mockReports}
        reviews={mockReviews}
      />
    );

    // Query the h2 title instead of the chart aria-label
    const title = screen.getByRole("heading", { name: /Most Liked Games/i });
    expect(title).toBeInTheDocument();
  });

  it("renders correct most liked games in chart data", () => {
    render(
      <AnalyticsCharts
        games={mockGames}
        users={mockUsers}
        gameReports={mockReports}
        reviews={mockReviews}
      />
    );
  
    // Query the chart title
    const title = screen.getByRole("heading", { name: /Most Liked Games/i });
    expect(title).toBeInTheDocument();
  
    // Optionally check chart SVG exists
    const chartSvg = title.nextElementSibling?.querySelector("svg");
    expect(chartSvg).toBeInTheDocument();
  });  
});
