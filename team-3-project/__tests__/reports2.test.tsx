import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import PendingReports from "@/components/admin/pendingReports";
import { 
  mockGames, 
  mockUsers, 
  mockReviews, 
  mockGameReports, 
  mockReplies, 
  mockReplyReports, 
  mockReviewReports 
} from "../app/lib/mockData";

global.fetch = jest.fn(() => Promise.resolve({ json: () => Promise.resolve({}) })) as jest.Mock;

describe("PendingReports additional coverage", () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it("renders empty states when no reports are provided", () => {
    render(
      <PendingReports
        pendingGameReports={[]}
        pendingReviewReports={[]}
        pendingReplyReports={[]}
        users={mockUsers}
        games={mockGames}
        reviews={mockReviews}
        replies={mockReplies}
      />
    );

    expect(screen.getByText("Game Reports")).toBeInTheDocument();
    expect(screen.getByText("No pending game reports.")).toBeInTheDocument();
    expect(screen.getByText("User Reports")).toBeInTheDocument();
    expect(screen.getByText("No pending user reports.")).toBeInTheDocument();
  });

  it("toggles showGames and showUsers checkboxes", () => {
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

    const gamesCheckbox = screen.getByRole("checkbox", { name: /show games/i });
    const usersCheckbox = screen.getByRole("checkbox", { name: /show users/i });

    expect(gamesCheckbox).toBeChecked();
    expect(usersCheckbox).toBeChecked();

    fireEvent.click(gamesCheckbox);
    expect(gamesCheckbox).not.toBeChecked();

    fireEvent.click(usersCheckbox);
    expect(usersCheckbox).not.toBeChecked();
  });

  it("opens modal for user reply report", () => {
    render(
      <PendingReports
        pendingGameReports={[]}
        pendingReviewReports={[]}
        pendingReplyReports={mockReplyReports}
        users={mockUsers}
        games={mockGames}
        reviews={mockReviews}
        replies={mockReplies}
      />
    );

    const replyReport = mockReplyReports[0];
    const reply = mockReplies.find(r => r.review_reply_id === replyReport.reply_id);
    expect(reply).toBeDefined();

    const reporter = mockUsers.find(u => u.user_id === replyReport.user_id);
    expect(reporter).toBeDefined();

    const reportCard = screen.getByRole("button", { name: new RegExp(`${reporter!.username}`, "i") });
    fireEvent.click(reportCard);

    const modal = screen.getByRole("dialog");
    expect(modal).toBeInTheDocument();
    expect(within(modal).getByText(reply!.review_text)).toBeInTheDocument();
  });

  it("can cancel removal reason entry and close reason box", () => {
    render(
      <PendingReports
        pendingGameReports={mockGameReports}
        pendingReviewReports={[]}
        pendingReplyReports={[]}
        users={mockUsers}
        games={mockGames}
        reviews={mockReviews}
        replies={mockReplies}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Game report for Game A/i }));
    fireEvent.click(screen.getByRole("button", { name: /Remove the reported item/i }));

    const textarea = screen.getByRole("textbox", { name: /Input field for removal reason/i });
    expect(textarea).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(screen.queryByRole("textbox", { name: /Input field for removal reason/i })).not.toBeInTheDocument();
  });

  it("handles confirm removal after filling reason textarea", async () => {
    render(
      <PendingReports
        pendingGameReports={mockGameReports}
        pendingReviewReports={[]}
        pendingReplyReports={[]}
        users={mockUsers}
        games={mockGames}
        reviews={mockReviews}
        replies={mockReplies}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Game report for Game A/i }));
    fireEvent.click(screen.getByRole("button", { name: /Remove the reported item/i }));

    const textarea = screen.getByRole("textbox", { name: /Input field for removal reason/i });
    fireEvent.change(textarea, { target: { value: "Inappropriate content" } });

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
