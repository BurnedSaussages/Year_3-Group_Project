"use client";

/**
 * @file Header.tsx
 * @module Header
 * @description 
 * Accessible navigation header for Access Play. 
 * 
 * Features:
 * - Speech recognition for voice navigation (page routing and menu control)
 * - Keyboard-accessible mobile menu toggling
 * - Screen reader-friendly labels and roles
 * 
 * Supports both desktop and mobile navigation and dynamically adjusts links based on login status.
 */

/**
 * Header component.
 *
 * Displays the top navigation bar with links to Home, Games, About,
 * and conditional links (Account, Your Games, or Sign In) depending on login status.
 * Provides both keyboard and voice-accessible navigation.
 *
 * @example
 * ```tsx
 * <Header />
 * ```
 * 
 * @returns {JSX.Element} The rendered header navigation component.
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import GamepadIcon from "./icons/gamepadIcon";
import styles from "../styles/navbar.module.css";
import "../app/globals.css";


export default function Header() {
  const router = useRouter();

  /** Whether the user is logged in */
  const isLoggedIn = true;

  /** State for mobile menu open/closed toggle */
  const [menuOpen, setMenuOpen] = useState(false);
  /**
   * Array of voice navigation commands used by speech recognition.
   * 
   * Each command includes:
   * - `command`: An array of trigger phrases.
   * - `callback`: Function executed when a phrase is recognized.
   * - `matchInterim` (optional): Enables faster interim matching for responsiveness.
   */

  const commands: any[] = [
    // Navigation commands
    { command: ["Go to Home", "Home", "Go home", "Home Page", "Homepage"], callback: () => router.push("/") },
    { command: ["Go to Games", "Games", "Go games", "Game Page"], callback: () => router.push("/games") },
    { command: ["Go to About", "About", "Go about", "About Page"], callback: () => router.push("/about") },
    { command: ["Go to Admin", "Admin", "Go admin", "Admin Page"], callback: () => router.push("/admin") },
    
    // Mobile menu commands
    { command: ["Open menu", "Show menu"], callback: () => !menuOpen && setMenuOpen(true) },
    { command: ["Close menu", "Hide menu"], callback: () => menuOpen && setMenuOpen(false) },

    // Back
    { command: ["Go back", "Back", "Previous page"], callback: () => router.back() },
  ];

  // Conditional commands based on login status
  if (isLoggedIn) {
    commands.push(
      {
        command: [
          "Go to Your Games",
          "Go to Favourites",
          "Favourites",
          "Go Favourites",
          "Your Games",
          "Your Favourites",
          "Favourites Page",
        ],
        callback: () => router.push("/favourites"),
        matchInterim: true,
      },
      {
        command: ["Go to Account", "Go to Account Details", "Account Details", "Account", "Account Page"],
        callback: () => router.push("/account"),
      }
    );
  } else {
    commands.push({
      command: ["Go to Sign in", "Go to Log in", "Sign in", "Log in"],
      callback: () => router.push("/login"),
    });
  }
  const { browserSupportsSpeechRecognition, transcript, listening} = useSpeechRecognition({ commands });
  /**
   * Initializes continuous speech recognition when supported by the browser.
   * Automatically begins listening for navigation-related voice commands.
   */

  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      // Start continuous listening for voice commands
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  return (
    <header className={styles.header} role="banner">
      {/* Main navigation container */}
      <nav
        className={styles["nav-container"]}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Mobile menu toggle button */}
        <button
          className={styles["menu-toggle"]}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {/* Hamburger bars with animation when menu is open */}
          <div className={`${styles.bar} ${menuOpen ? styles.bar1open : ""}`}></div>
          <div className={`${styles.bar} ${menuOpen ? styles.bar2open : ""}`}></div>
          <div className={`${styles.bar} ${menuOpen ? styles.bar3open : ""}`}></div>
        </button>

        {/* Logo and brand name */}
        <Link
          tabIndex={0}
          href="/"
          className={styles["logo-section"]}
          aria-label="Home page"
        >
          <div className={styles["logo-icon"]}>
            <div className={styles["gamepad-icon-wrapper"]} aria-hidden="true">
              <GamepadIcon />
            </div>
          </div>
          <span className={styles["logo-text"]}>Access Play</span>
        </Link>

        {/* Desktop navigation links */}
        <div className={styles["nav-links"]}>
          {isLoggedIn && (
            <Link href="/favourites" className={styles["nav-link"]} aria-label="Your Games">
              Your Games
            </Link>
          )}
          <Link href="/admin" className={styles["nav-link"]} aria-label="Admin">
            Admin
          </Link>
          <Link href="/games" className={styles["nav-link"]} aria-label="Games">
            Games
          </Link>
          <Link href="/about" className={styles["nav-link"]} aria-label="About">
            About
          </Link>

          {/* Profile section for logged-in users */}
          {isLoggedIn ? (
            <div className={styles["profile-section"]}>
              <Link
                href="/account"
                className={styles["nav-link"]}
                aria-label="Account details"
              >
                Account Details
              </Link>
              <Link
                href="/account"
                aria-label="Profile Picture">
                <img
                  src="/default.png"
                  alt="User profile"
                  className={styles["profile-pic"]}
                />
              </Link>
            </div>
          ) : (
            // Sign in button for non-logged-in users
            <Link href="/login" aria-label="Sign in to your account">
              <button className={styles["signin-btn"]}>Sign In</button>
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className={styles["mobile-menu"]}
          role="menu"
          aria-label="Mobile navigation"
        >
          {isLoggedIn && (
            <Link
              href="/favourites"
              className={styles["mobile-link"]}
              role="menuitem"
              onClick={() => setMenuOpen(false)} // Close menu on click
            >
              Your Games
            </Link>
          )}
          <Link
            href="/games"
            className={styles["mobile-link"]}
            role="menuitem"
            onClick={() => setMenuOpen(false)}
          >
            Games
          </Link>
          <Link
            href="/about"
            className={styles["mobile-link"]}
            role="menuitem"
            onClick={() => setMenuOpen(false)}
          >
            About
          </Link>
          {isLoggedIn ? (
            <Link
              href="/account"
              className={styles["mobile-link"]}
              role="menuitem"
              onClick={() => setMenuOpen(false)}
            >
              Account Details
            </Link>
          ) : (
            <Link
              href="/login"
              className={styles["mobile-link"]}
              role="menuitem"
              onClick={() => setMenuOpen(false)}
            >
              Sign In
            </Link>
          )}
        </div>
      )}
      {/* Voice Commands Tests */}
      {/* <p style={{position: 'absolute', top: '100px', left: '20px', color: 'red'}}>
        {listening ? transcript : "Nothing"}
      </p> */}
    </header>
  );
}
