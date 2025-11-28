import { render, screen } from "@testing-library/react";
import AdminDashboard from "@/components/admin/home";
import { GameOverview, Categories, Tag } from "@/app/lib/definitions";
import { useRouter } from "next/navigation";
import { mockGames, mockCategories, mockTags } from "@/app/lib/mockData";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

describe("AdminDashboard links", () => {
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
    });
  });

  it("renders all dashboard links correctly", () => {
    render(
      <AdminDashboard
        games={mockGames}
        categories={mockCategories}
        tag={mockTags}
        reports={5}
      />
    );

    const gamesLink = screen.getByText("View Games").closest("a");
    const categoriesLink = screen.getByText("View Categories").closest("a");
    const tagsLink = screen.getByText("View Tags").closest("a");
    const reportsLink = screen.getByText("View Reports").closest("a");
    const analyticsLink = screen.getByText("View Analytics").closest("a");

    expect(gamesLink).toHaveAttribute("href", "/admin/games");
    expect(categoriesLink).toHaveAttribute("href", "/admin/categories");
    expect(tagsLink).toHaveAttribute("href", "/admin/tags");
    expect(reportsLink).toHaveAttribute("href", "/admin/reports");
    expect(analyticsLink).toHaveAttribute("href", "/admin/analytics");
  });
});
