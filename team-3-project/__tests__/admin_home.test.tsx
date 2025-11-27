// __tests__/adminHome.test.tsx
import { render, screen } from "@testing-library/react";
import AdminHome from "../app/admin/page";
import AdminDashboard from "../components/admin/home";
import '@testing-library/jest-dom';

// Mock the data fetching functions
jest.mock("../app/lib/data", () => ({
  getCategories: jest.fn(),
  getTags: jest.fn(),
  getGameOverviews: jest.fn(),
  getGameReports: jest.fn(),
  getReviewReports: jest.fn(),
  getReplyReports: jest.fn(),
}));

// Mock AdminDashboard to just render a simple div so we can test props
jest.mock("../components/admin/home", () => jest.fn(() => <div data-testid="admin-dashboard" />));

describe("AdminHome Server Component", () => {
  const {
    getCategories,
    getTags,
    getGameOverviews,
    getGameReports,
    getReviewReports,
    getReplyReports,
  } = require("../app/lib/data");

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });

  it("fetches all data and renders AdminDashboard with correct props", async () => {
    // Arrange: Mock return values
    const mockGames = [{ id: 1, title: "Game 1" }];
    const mockCategories = ["Action", "Puzzle"];
    const mockTags = ["Multiplayer", "Singleplayer"];
    const mockGameReports = [1, 2];
    const mockReviewReports = [1];
    const mockReplyReports = [1, 2, 3];

    getGameOverviews.mockResolvedValue(mockGames);
    getCategories.mockResolvedValue(mockCategories);
    getTags.mockResolvedValue(mockTags);
    getGameReports.mockResolvedValue(mockGameReports);
    getReviewReports.mockResolvedValue(mockReviewReports);
    getReplyReports.mockResolvedValue(mockReplyReports);

    // Act
    const element = await AdminHome();

    // Render returned JSX so we can test it
    render(element);

    // Assert: AdminDashboard is rendered
    expect(screen.getByTestId("admin-dashboard")).toBeInTheDocument();

    // Assert: AdminDashboard was called with correct props
    expect(AdminDashboard).toHaveBeenCalledWith(
      {
        games: mockGames,
        categories: mockCategories,
        tag: mockTags,
        reports: mockGameReports.length + mockReviewReports.length + mockReplyReports.length,
      },
      expect.any(Object) // context
    );
  });
});
