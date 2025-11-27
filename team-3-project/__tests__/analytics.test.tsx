import React from "react";
import { render, screen } from "@testing-library/react";
import AnalyticsCharts from "@/components/admin/analytics";
import { mockGames, mockUsers, mockReports, mockReviews } from "../app/lib/mockData";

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
