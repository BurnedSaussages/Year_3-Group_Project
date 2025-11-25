"use client";
import { useState, useEffect, useRef } from "react";
import { GameReports, ReviewReports, ReplyReports, User, GameOverview } from "@/app/lib/definitions";
import styles from '@/styles/admin-reports.module.css'

type Props = {
  pendingGameReports: GameReports[];
  pendingReviewReports: ReviewReports[];
  pendingReplyReports: ReplyReports[];
  users: User[];
  games: GameOverview[];
};

// Type guards
function isReviewReport(report: ReviewReports | ReplyReports): report is ReviewReports {
  return (report as ReviewReports).reply_id !== undefined;
}

function isReplyReport(report: ReviewReports | ReplyReports): report is ReplyReports {
  return (report as ReplyReports).review_id !== undefined;
}

type ModalData = {
  type: "game" | "user";
  report: GameReports | ReviewReports | ReplyReports;
  extra?: any;
} | null;

export default function PendingReports({
  pendingGameReports,
  pendingReviewReports,
  pendingReplyReports,
  users,
  games,
}: Props) {
  const [showGames, setShowGames] = useState(true);
  const [showUsers, setShowUsers] = useState(true);
  const [modal, setModal] = useState<ModalData>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Focus trap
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
        setModal(null);
      }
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

  // Handlers
  const openModal = (type: "game" | "user", report: GameReports | ReviewReports | ReplyReports) => {
    setModal({ type, report });
  };

  const closeModal = () => setModal(null);

  const handleDismiss = () => {
    console.log("Dismiss clicked", modal);
    closeModal();
  };

  const handleRemove = () => {
    console.log("Remove clicked", modal);
    closeModal();
  };
  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Pending Reports</h1>
  
      {/* Checkboxes */}
      <div className={styles.reportFilters}>
        <label>
          <input type="checkbox" checked={showGames} onChange={() => setShowGames(!showGames)} />
          Show Game Reports
        </label>
        <label>
          <input type="checkbox" checked={showUsers} onChange={() => setShowUsers(!showUsers)} />
          Show User Reports
        </label>
      </div>
  
      {/* Game Reports */}
      {showGames && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Game Reports</h2>
          {pendingGameReports.length === 0 && <p className={styles.noResults}>No pending game reports.</p>}
          <div className={styles.reportGrid}>
            {pendingGameReports.map(report => {
              const game = games.find(g => g.game_id === report.game_id);
              if (!game) return null;
              return (
                <div key={report.reported_game_id} className={styles.reportCard} onClick={() => openModal("game", report)}>
                  <img src={`/${game.thumbnail}`} alt={game.title} className={styles.reportImage} />
                  <div className={styles.reportInfo}>
                    <p className={styles.title}>{game.title}</p>
                    <p className={styles.reason}>Reported reason: {report.reson}</p>
                    <p className={styles.date}>
                      Date reported: {new Date(report.date_reported).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
  
      {/* User Reports */}
      {showUsers && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>User Reports</h2>
          {pendingReviewReports.length + pendingReplyReports.length === 0 && <p className={styles.noResults}>No pending user reports.</p>}
          <div className={styles.reportGrid}>
            {[...pendingReviewReports, ...pendingReplyReports].map(report => {
              const user = users.find(u => u.user_id === report.user_id);
              if (!user) return null;
  
              let reportType: string;
              let reportId: number;
  
              if (isReviewReport(report)) {
                reportType = "reply";
                reportId = report.reply_id;
              } else if (isReplyReport(report)) {
                reportType = "review";
                reportId = report.review_id;
              } else return null;
  
              return (
                <div key={`${user.user_id}-${reportId}`} className={styles.reportCard} onClick={() => openModal("user", report)}>
                  <img src={`/${user.profile_picture || "default.png"}`} alt={user.username} className={styles.userImage} />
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
  
      {/* Modal */}
      {modal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal} ref={modalRef} role="dialog" aria-modal="true">
            <h3 className={styles.modalTitle}>{modal.type === "game" ? "Game Report" : "User Report"}</h3>
  
            {modal.type === "game" && "reson" in modal.report && (
              <p className={styles.modalText}><strong>Reason:</strong> {modal.report.reson}</p>
            )}
  
            <div className={styles.modalButtons}>
              <button className={styles.cancelButton} onClick={closeModal}>Cancel</button>
              <button className={styles.dismissButton} onClick={handleDismiss}>Dismiss</button>
              <button className={styles.removeButton} onClick={handleRemove}>Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );  
}
