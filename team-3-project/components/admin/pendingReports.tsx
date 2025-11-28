"use client";
import { useState, useEffect, useRef } from "react";
import { GameReports, ReviewReports, ReplyReports, User, GameOverview, ReviewReply, Review, } from "@/app/lib/definitions";
import styles from "@/styles/admin-reports.module.css";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import Fuse from "fuse.js";
import { getGameById } from "@/app/lib/data";

/**
 * Props for the PendingReports admin component.
 *
 * Contains all report data and related entities needed to
 * display and manage pending game, review, and reply reports.
 *
 * @property pendingGameReports - List of all unresolved game reports.
 * @property pendingReviewReports - List of all unresolved review reports.
 * @property pendingReplyReports - List of all unresolved reply reports.
 * @property users - Full user list for resolving report authors.
 * @property games - Full game list for resolving game information.
 * @property replies - List of all review replies (used to show reported reply content).
 * @property reviews - List of all user reviews (used to show reported review content).
 */
type Props = {
  pendingGameReports: GameReports[];
  pendingReviewReports: ReviewReports[];
  pendingReplyReports: ReplyReports[];
  users: User[];
  games: GameOverview[];
  replies: ReviewReply[];
  reviews: Review[];
};
type ReportStatus = "DISMISS" | "REMOVE";
type ReportType = "game" | "review" | "reply";

/**
 * Message for the reporting user
 */
function getMessage(
  status: ReportStatus,
  type: ReportType,
  reporterUsername: string,
  contentAuthorUsername?: string,
  contentMessage?: string
): string {
  if (status === "DISMISS") {
    return `Hello ${reporterUsername},\n\nYour report for ${contentAuthorUsername ? `${contentAuthorUsername}'s message` : "the content"} "${contentMessage || ""}" has been reviewed and dismissed. Thank you for helping keep our community safe!`;
  } else if (status === "REMOVE") {
    return `Hello ${reporterUsername},\n\nYour report for ${contentAuthorUsername ? `${contentAuthorUsername}'s message` : "the content"} "${contentMessage || ""}" has been actioned and the reported content has been removed.`;
  }
  return "Hello, this is a notification regarding your report.";
}

/**
 * Message for the author of the content
 */
function getAuthorMessage(
  type: ReportType,
  authorUsername: string,
  contentMessage: string,
  gameTitle?: string,
  reason?: string
): string {
  if (type === "game") {
    return `Hello ${authorUsername},\n\nYour game content has been removed.\nGame: ${gameTitle || "Unknown"}\nReason: ${reason || "Not provided"}`;
  } else {
    return `Hello ${authorUsername},\n\nYour message has been removed.\nMessage: "${contentMessage}"\n${gameTitle ? `Game: ${gameTitle}` : ""}\nReason: ${reason || "Not provided"}`;
  }
}


function isReviewReport(report: ReviewReports | ReplyReports): report is ReviewReports {
  return (report as ReviewReports).review_id !== undefined;
}

type ModalData =
  | { type: "game"; report: GameReports }
  | { type: "user"; report: ReviewReports | ReplyReports };

/**
 * Admin interface for handling all pending content reports, including:
 * - Game reports
 * - Review reports
 * - Reply reports
 *
 * This component supports:
 * - Keyboard navigation & focus trapping
 * - Screen reader labels for accessibility
 * - Voice commands using the Web Speech API
 * - Fuzzy search for "open *" commands
 *
 * @param props - {@link Props}
 * @returns JSX component for managing pending reports.
 */
export default function PendingReports({
  pendingGameReports,
  pendingReviewReports,
  pendingReplyReports,
  users,
  games,
  reviews,
  replies,
}: Props) {
  const [showGames, setShowGames] = useState(true);
  const [showUsers, setShowUsers] = useState(true);
  const [modal, setModal] = useState<ModalData | null>(null);
  const gameListRef = useRef<HTMLDivElement>(null);
  const userListRef = useRef<HTMLDivElement>(null);  
  const [gameReports, setGameReports] = useState(pendingGameReports);
  const [reviewReports, setReviewReports] = useState(pendingReviewReports);
  const [replyReports, setReplyReports] = useState(pendingReplyReports);
  const [showReasonBox, setShowReasonBox] = useState(false);
  const [removalReason, setRemovalReason] = useState("");
  useEffect(() => {
    document.title = 'Reports';
  }, []);

  const modalRef = useRef<HTMLDivElement>(null);

  const userFuse = new Fuse(users, { keys: ["username"], threshold: 0.4 });

  const commands: any[] = [
    { 
      command: ["open *"], 
      callback: (itemName: string) => { 
        const game = games.find(g => g.title.toLowerCase() === itemName.toLowerCase());
        if (game) { 
          const report = pendingGameReports.find(r => r.game_id === game.game_id); 
          if (report) openModal("game", report); 
          return; 
        }
  
        const results = userFuse.search(itemName);
        if (results.length > 0) {
          const user = results[0].item;
          const userReport = [...pendingReviewReports, ...pendingReplyReports].find(r => r.user_id === user.user_id);
          if (userReport) openModal("user", userReport);
        }
      } 
    },
    { command: ["cancel", "close"], callback: () => { closeModal(); } },
    { command: ["dismiss", "dismissed"], callback: () => { handleDismiss(); } },
    { command: ["remove", "Delete"], callback: () => { if (!showReasonBox) setShowReasonBox(true);} },
    { command: ["confirm", "remove"], callback: () => { if (showReasonBox) handleRemove()} },
    { command: ["show game reports"], callback: () => { setShowGames(true); } },
    { command: ["show user reports"], callback: () => { setShowUsers(true); } },
    { command: ["hide game reports"], callback: () => { setShowGames(false); } },
    { command: ["hide user reports"], callback: () => { setShowUsers(false); } },
    { command: ["check game reports", "toggle game reports"], callback: () => { setShowGames(prev => !prev); } },
    { command: ["check user reports", "toggle user reports"], callback: () => { setShowUsers(prev => !prev); } },
    {
      command: ["reason *"],
      callback: (spokenReason: string) => {
        setRemovalReason(spokenReason);
    
        if (modal) {
          // Fill the textbox in the modal
          setShowReasonBox(true);
        } else {
          // No modal → auto-run removal flow
          const active = document.activeElement as HTMLElement | null;
          if (!active) return;
    
          active.click();
    
          setTimeout(() => {
            setShowReasonBox(true);
            setTimeout(() => {
              handleRemove();
              setRemovalReason("");
            }, 250);
          }, 150);
        }
      },
    },
  ];  

  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);
    

  const focusFirstReport = (type: "game" | "user") => {
    let container = type === "game" ? gameListRef.current : userListRef.current;
    if (!container) return;
  
    const firstCard = container.querySelector<HTMLElement>("[role='button']");
    if (firstCard) firstCard.focus();
  };
  
  useEffect(() => {
    if (!modal) return;

    const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
    );
    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { 
        setModal(null)
        focusFirstReport("user");
      };
      if (e.key === "Tab") {
        if (document.activeElement === last && !e.shiftKey) {
          e.preventDefault();
          first.focus();
        } else if (document.activeElement === first && e.shiftKey) {
          e.preventDefault();
          last.focus();
        }
      }
    };

    first.focus();
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modal]);

  const openModal = (type: "game" | "user", report: GameReports | ReviewReports | ReplyReports) => {
    setModal(type === "game" ? { type, report: report as GameReports } : { type, report: report as ReviewReports | ReplyReports });
  };

  const closeModal = () => { 
    setModal(null) 
    focusFirstReport("user");
    setShowReasonBox(false);
    setRemovalReason("");

  };

  const handleDismiss = async () => {
    if (!modal) return;
  
    let reportType: "game" | "review" | "reply";
    let reportId: number;
  
    if (modal.type === "game") {
      reportType = "game";
      reportId = (modal.report as GameReports).reported_game_id;
    } else if (isReviewReport(modal.report)) {
      reportType = "review";
      reportId = (modal.report as ReviewReports).reported_review_id;
    } else {
      reportType = "reply";
      reportId = (modal.report as ReplyReports).reported_reply_id;
    }
  
    try {
      await fetch("/api/admin/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: reportType, id: reportId, status: "DISMISS" }),
      });
  
      const reporter = users.find(u => u.user_id === modal.report.user_id);
  
      let contentAuthor: User | undefined;
      let contentMessage: string | undefined;
      let game: GameOverview | undefined;
  
      if (modal.type === "game") {
        game = games.find(g => g.game_id === (modal.report as GameReports).game_id);
        contentMessage = (modal.report as GameReports).reason;
      } else if (isReviewReport(modal.report)) {
        const review = reviews.find(r => r.review_id === (modal.report as ReviewReports).review_id);
        contentAuthor = users.find(u => u.user_id === review?.user_id);
        contentMessage = review?.review_text || "";
        game = games.find(g => g.game_id === review?.game_id);
      } else {
        const reply = replies.find(r => r.review_reply_id === (modal.report as ReplyReports).reply_id);
        contentAuthor = users.find(u => u.user_id === reply?.user_id);
        contentMessage = reply?.review_text || "";
        const review = reviews.find(r => r.review_id === reply?.review_id);
        game = games.find(g => g.game_id === review?.game_id);
      }
  
      if (reporter) {
        const message = getMessage("DISMISS", reportType, reporter.username, contentAuthor?.username, contentMessage);
        await fetch("/api/admin/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: reporter.email,
            subject: "Report Dismissed",
            message,
          }),
        });
      }
  
      if (reportType === "game") setGameReports(prev => prev.filter(r => r.reported_game_id !== reportId));
      else if (reportType === "review") setReviewReports(prev => prev.filter(r => r.reported_review_id !== reportId));
      else setReplyReports(prev => prev.filter(r => r.reported_reply_id !== reportId));
  
      setModal(null);
      if (reportType === "game") focusFirstReport("game");
      else focusFirstReport("user");
    } catch (err) {
      console.error("Error dismissing report:", err);
    }
  };
  
  const handleRemove = async () => {
    if (!modal) return;
  
    const reason = removalReason.trim();
    if (!reason) {
      alert("No reason provided. Say 'reason ...' to set it by voice.");
      return;
    }
  
    let reportType: "game" | "review" | "reply";
    let reportId: number; 
    let itemId: number;
  
    if (modal.type === "game") {
      reportType = "game";
      reportId = (modal.report as GameReports).reported_game_id;
      itemId = (modal.report as GameReports).game_id;
    } else if (isReviewReport(modal.report)) {
      reportType = "review";
      reportId = (modal.report as ReviewReports).reported_review_id;
      itemId = (modal.report as ReviewReports).review_id;
    } else {
      reportType = "reply";
      reportId = (modal.report as ReplyReports).reported_reply_id;
      itemId = (modal.report as ReplyReports).reply_id;
    }
  
    try {
      await fetch("/api/admin/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: reportType, id: itemId, status: "REMOVE_ITEM" }),
      });
  
      await fetch("/api/admin/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: reportType, id: reportId, status: "REMOVE" }),
      });
  
      const reporter = users.find(u => u.user_id === modal.report.user_id);
  
      let contentAuthor: User | undefined;
      let contentMessage: string | undefined;
      let game: GameOverview | undefined;
  
      if (modal.type === "game") {
        game = games.find(g => g.game_id === (modal.report as GameReports).game_id);
        contentMessage = (modal.report as GameReports).reason;
      } else if (isReviewReport(modal.report)) {
        const review = reviews.find(r => r.review_id === (modal.report as ReviewReports).review_id);
        contentAuthor = users.find(u => u.user_id === review?.user_id);
        contentMessage = review?.review_text || "";
        game = games.find(g => g.game_id === review?.game_id);
      } else {
        const reply = replies.find(r => r.review_reply_id === (modal.report as ReplyReports).reply_id);
        contentAuthor = users.find(u => u.user_id === reply?.user_id);
        contentMessage = reply?.review_text || "";
        const review = reviews.find(r => r.review_id === reply?.review_id);
        game = games.find(g => g.game_id === review?.game_id);
      }
  
      if (reporter) {
        const message = getMessage("REMOVE", reportType, reporter.username, contentAuthor?.username, contentMessage);
        await fetch("/api/admin/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: reporter.email,
            subject: "Report Removed",
            message,
          }),
        });
      }
  
      if (contentAuthor) {
        const message = getAuthorMessage(reportType, contentAuthor.username, contentMessage!, game?.title, reason);
        await fetch("/api/admin/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: contentAuthor.email,
            subject: "Your content has been removed",
            message,
          }),
        });
      }
  
      if (reportType === "game") setGameReports(prev => prev.filter(r => r.reported_game_id !== reportId));
      else if (reportType === "review") setReviewReports(prev => prev.filter(r => r.reported_review_id !== reportId));
      else setReplyReports(prev => prev.filter(r => r.reported_reply_id !== reportId));
  
      setModal(null);
      if (reportType === "game") focusFirstReport("game");
      else focusFirstReport("user");
    } catch (err) {
      console.error("Error removing report/item:", err);
    }
    setShowReasonBox(false);
    setRemovalReason("");
  };  
  
  const getUserReportContent = (report: ReviewReports | ReplyReports) => {
    if (isReviewReport(report)) {
      const review = reviews.find(r => r.review_id === report.review_id);
      return review?.review_text || "Content not found.";
    } else {
      const reply = replies.find(r => r.review_reply_id === report.reply_id);
      return reply?.review_text || "Content not found.";
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Pending Reports</h1>

      <div className={styles.reportFilters}>
        <div className={styles["checkbox-wrapper-12"]}>
          <div className={styles.cbx}>
            <input
              type="checkbox"
              id="show-games-checkbox"
              checked={showGames}
              aria-label={"show games"}
              onChange={() => setShowGames(!showGames)}
            />
            <label htmlFor="show-games-checkbox"></label>
            <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
              <path d="M2 8.36364L6.23077 12L13 2"></path>
            </svg>
          </div>
          <span className={styles.filterLabel}>Show Game Reports</span>
        </div>

        <div className={styles["checkbox-wrapper-12"]}>
          <div className={styles.cbx}>
            <input
              type="checkbox"
              id="show-users-checkbox"
              aria-label={"show users"}
              checked={showUsers}
              onChange={() => setShowUsers(!showUsers)}
            />
            <label htmlFor="show-users-checkbox"></label>
            <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
              <path d="M2 8.36364L6.23077 12L13 2"></path>
            </svg>
          </div>
          <span className={styles.filterLabel}>Show User Reports</span>
        </div>
      </div>


      {showGames && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Game Reports</h2>
          {gameReports.length === 0 && <p className={styles.noResults}>No pending game reports.</p>}
          <div className={styles.reportGrid} ref={gameListRef}>
            {gameReports.map(report => {
              const game = games.find(g => g.game_id === report.game_id);
              if (!game) return null;
              return (
                <div
                  key={report.reported_game_id}
                  className={styles.reportCard}
                  role="button"
                  tabIndex={0}
                  aria-label={`Game report for ${game.title}. Reason: ${report.reason}. Click to open details.`}
                  onClick={() => openModal("game", report)}
                  onKeyDown={(e) => { if(e.key === "Enter") openModal("game", report) }}
                >
                  <img src={`/${game.thumbnail}`} alt={`${game.title} thumbnail`} className={styles.reportImage} />
                  <div className={styles.reportInfo}>
                    <p className={styles.title}>{game.title}</p>
                    <p className={styles.reason}>Reported reason: {report.reason}</p>
                    <p className={styles.date}>{new Date(report.date_reported).toLocaleDateString("en-GB")}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {showUsers && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>User Reports</h2>
          {reviewReports.length + replyReports.length === 0 && <p className={styles.noResults}>No pending user reports.</p>}
          <div className={styles.reportGrid} ref={userListRef}>
            {[...reviewReports, ...replyReports].map(report => {
              const user = users.find(u => u.user_id === report.user_id);
              if (!user) return null;

              const reportType = isReviewReport(report) ? "review" : "reply";
              const reportId = isReviewReport(report) ? report.reported_review_id : report.reported_reply_id;
              const contentPreview = getUserReportContent(report);

              return (
                <div
                  key={`${reportType}-${user.user_id}-${reportId}`}
                  className={styles.reportCard}
                  role="button"
                  tabIndex={0}
                  aria-label={`User report from ${user.username}. Reported ${reportType}: ${contentPreview}. Click to open details.`}
                  onClick={() => openModal("user", report)}
                  onKeyDown={(e) => { if(e.key === "Enter") openModal("user", report) }}
                >
                  <img src={`/${user.profile_picture || "default.png"}`} alt={`${user.username} profile picture`} className={styles.userImage} />
                  <div className={styles.reportInfo}>
                    <p className={styles.title}>{user.username}</p>
                    <p className={styles.reason}>Reported {reportType}</p>
                    <p className={styles.date}>{new Date(report.date_reported).toLocaleDateString("en-GB")}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
      {modal && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.modal}
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            {!showReasonBox && (
              <>
                <h3 id="modal-title" className={styles.modalTitle}>
                  {modal.type === "game" ? "Game Report" : "User Report"}
                </h3>

                <div id="modal-description">
                  {modal.type === "game" && "reason" in modal.report && (
                    <p tabIndex={0} className={styles.modalText}>
                      <strong>Reason:</strong> {modal.report.reason}
                    </p>
                  )}

                  {modal.type === "user" && (
                    <p tabIndex={0} className={styles.modalText}>
                      <strong>Reported Content:</strong> {getUserReportContent(modal.report)}
                    </p>
                  )}
                </div>

                <div className={styles.modalButtons}>
                  <button
                    className={styles.cancelButton}
                    onClick={closeModal}
                    aria-label="Cancel and close modal"
                  >
                    Cancel
                  </button>

                  <button
                    className={styles.dismissButton}
                    onClick={handleDismiss}
                    aria-label="Dismiss this report"
                  >
                    Dismiss
                  </button>

                  <button
                    className={styles.removeButton}
                    onClick={() => setShowReasonBox(true)}
                    aria-label="Remove the reported item and provide removal reason"
                  >
                    Remove
                  </button>
                </div>
              </>
            )}

            {showReasonBox && (
              <div className={styles.reasonBox}>
                <h3 className={styles.modalTitle}>Removal Reason</h3>

                <label htmlFor="reason-input" className={styles.reasonLabel}>
                  Please provide a reason:
                </label>

                <textarea
                  id="reason-input"
                  className={styles.reasonInput}
                  value={removalReason}
                  onChange={(e) => setRemovalReason(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleRemove();
                    }
                  }}
                  autoFocus
                  aria-label="Input field for removal reason"
                />

                <div className={styles.reasonButtons}>
                  <button
                    className={styles.confirmButton}
                    onClick={handleRemove}
                    aria-label="Confirm removal and send reason"
                  >
                    Confirm Removal
                  </button>

                  <button
                    className={styles.cancelButton}
                    onClick={() => {
                      setShowReasonBox(false);
                      setRemovalReason("");
                    }}
                    aria-label="Cancel removal reason entry and return to previous modal"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}


    </div>
  );
}
