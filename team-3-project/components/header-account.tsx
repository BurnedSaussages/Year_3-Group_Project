"use client";

import "../app/globals.css";
import Link from "next/link";
import GamepadIcon from "./icons/gamepadIcon";
import styles from "../styles/navbar.module.css";

export default function Header() {
  const isLoggedIn = true;

  return (
    <nav className={styles["nav-container"]}>
      <Link href="/" className={styles["logo-section"]}>
        <div className={styles["logo-icon"]}>
          <div className={styles["gamepad-icon-wrapper"]}>
            <GamepadIcon />
          </div>
        </div>
        <span className={styles["logo-text"]}>Access Play</span>
      </Link>

      <div className={styles["nav-links"]}>
        {isLoggedIn && (
          <Link href="/liked" className={styles["nav-link"]}>
            Your Games
          </Link>
        )}
        <Link href="/games" className={styles["nav-link"]}>Games</Link>
        <Link href="/about" className={styles["nav-link"]}>About</Link>
        {isLoggedIn ? (
          <div className={styles["profile-section"]}>
            <Link href="/account" className={styles["nav-link"]}>
              Account Details
            </Link>
            <img
              src="/default.png"
              alt="Profile"
              className={styles["profile-pic"]}
            />
          </div>
        ) : (
          <Link href="/login">
            <button className={styles["signin-btn"]}>Sign In</button>
          </Link>
        )}
      </div>
    </nav>
  );
}
