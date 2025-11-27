import React from "react";
import { render, screen } from "@testing-library/react";
import AnalyticsCharts from "@/components/admin/analytics";
import { mockGames, mockUsers, mockReports, mockReviews } from "../app/lib/mockData";

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

jest.mock("react-speech-recognition", () => ({
  useSpeechRecognition: jest.fn(() => ({
    browserSupportsSpeechRecognition: false,
  })),
  default: { startListening: jest.fn() },
}));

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
  
    const title = screen.getByRole("heading", { name: /Most Liked Games/i });
    expect(title).toBeInTheDocument();
  
    const chartSvg = title.nextElementSibling?.querySelector("svg");
    expect(chartSvg).toBeInTheDocument();
  });  
});
