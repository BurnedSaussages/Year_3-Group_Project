import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import PendingReports from "@/components/admin/pendingReports";
import { mockGames, mockUsers, mockReviews, mockGameReports, mockReplies, mockReplyReports, mockReviewReports } from "../app/lib/mockData";

global.fetch = jest.fn(() => Promise.resolve({ json: () => Promise.resolve({}) })) as jest.Mock;

describe("PendingReports", () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it("renders game and user reports correctly", () => {
    render(
      <PendingReports
        pendingGameReports={mockGameReports}
        pendingReviewReports={mockReviewReports}
        pendingReplyReports={mockReplyReports}
        users={mockUsers}
        games={mockGames}
        reviews={mockReviews}
        replies={mockReplies}
      />
    );

    expect(screen.getByText("Game Reports")).toBeInTheDocument();
    expect(screen.getByText("Game A")).toBeInTheDocument();
    expect(screen.getByText("User Reports")).toBeInTheDocument();
    expect(screen.getByText("User1")).toBeInTheDocument();
    expect(screen.getByText("User2")).toBeInTheDocument();
  });

  it("opens modal when clicking on a game report", () => {
    render(
      <PendingReports
        pendingGameReports={mockGameReports}
        pendingReviewReports={[]}
        pendingReplyReports={[]}
        users={mockUsers}
        games={mockGames}
        reviews={[]}
        replies={[]}
      />
    );

    const reportCard = screen.getByRole("button", { name: /Game report for Game A/i });
    fireEvent.click(reportCard);

    const modal = screen.getByRole("dialog") || screen.getByText("Game Report").closest('div');

    expect(screen.getByText("Game Report")).toBeInTheDocument();
    expect(within(modal!).getByText(/bug/)).toBeInTheDocument();
  });

  it("opens modal when clicking on a user review report", () => {
    render(
      <PendingReports
        pendingGameReports={mockGameReports}
        pendingReviewReports={mockReviewReports}
        pendingReplyReports={mockReplyReports}
        users={mockUsers}
        games={mockGames}
        reviews={mockReviews}
        replies={mockReplies}
      />
    );

    const reportCard = screen.getByRole("button", { name: /User report from User2/i });
    fireEvent.click(reportCard);

    const modal = screen.getByRole("dialog") || screen.getByText("User Report").closest('div');

    expect(screen.getByText("User Report")).toBeInTheDocument();
    expect(within(modal!).getByText(/Great game!/)).toBeInTheDocument();
  });

  it("dismisses a report and calls fetch with correct payload", async () => {
    render(
      <PendingReports
        pendingGameReports={mockGameReports}
        pendingReviewReports={[]}
        pendingReplyReports={[]}
        users={mockUsers}
        games={mockGames}
        reviews={[]}
        replies={[]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Game report for Game A/i }));
    fireEvent.click(screen.getByRole("button", { name: /Dismiss this report/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/admin/report",
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining('"status":"DISMISS"'),
        })
      );
    });
  });

  it("opens reason box and removes report", async () => {
    render(
      <PendingReports
        pendingGameReports={mockGameReports}
        pendingReviewReports={[]}
        pendingReplyReports={[]}
        users={mockUsers}
        games={mockGames}
        reviews={[]}
        replies={[]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Game report for Game A/i }));
    fireEvent.click(screen.getByRole("button", { name: /Remove the reported item/i }));

    const textarea = screen.getByRole("textbox", { name: /Input field for removal reason/i });
    fireEvent.change(textarea, { target: { value: "Inappropriate content violation" } });

    fireEvent.click(screen.getByRole("button", { name: /Confirm removal/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/admin/report",
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining('"status":"REMOVE_ITEM"'),
        })
      );
    });
  });
});
