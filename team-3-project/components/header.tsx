"use client";

/**
 * @file Header.tsx
 * @module Header
 * @description 
 * Accessible navigation header for Access Play with dynamic content for Admin, User, and Guest navigation.
 */
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import GamepadIcon from "./icons/gamepadIcon";
import styles from "../styles/navbar.module.css";
import "../app/globals.css";
import FontColorPopup from "./fonts/fontSizeModifier";
interface Props {
  role?: string;
}

export default function Header({ role = "admin" }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  let guest = false;
  let user = false; 
  let isAdmin = false;
  const [showPopup, setShowPopup] = useState(false);
  if (role.toLowerCase() === "guest") guest=true // Assuming "guest" means not logged in
  if (role.toLowerCase() === "user") user=true // Regular user is logged in, but not admin
  if (role.toLowerCase() === "admin") isAdmin=true // Admin is logged in and has admin privileges
  

  // Determine the role of the user
  const isOnAdminPages = pathname.startsWith("/admin"); // Check if we're on an admin page
  /** State for mobile menu open/closed toggle */
  const [menuOpen, setMenuOpen] = useState(false);

  /**
   * Array of voice navigation commands used by speech recognition.
   */
  const commands: any[] = [
    // Common navigation commands
    { command: ["Go to Home", "Home", "Go home", "Home Page", "Homepage"], callback: () => router.push("/") },
    { command: ["Go to Games", "Games", "Go games", "Game Page"], callback: () => router.push(isOnAdminPages ? "/admin/games" : "/games") },
    { command: ["Go to About", "About", "Go about", "About Page"], callback: () => router.push(isOnAdminPages? "/admin/about" : "/about") },
    { command: ["accessibility", "open accessibility"], callback: () => setShowPopup(true)},
    // Back
    { command: ["Go back", "Back", "Previous page"], callback: () => router.back() },

    // Mobile menu commands
    { command: ["Open menu", "Show menu"], callback: () => !menuOpen && setMenuOpen(true) },
    { command: ["Close menu", "Hide menu"], callback: () => menuOpen && setMenuOpen(false) },
  ];

  /**
   * Admin-specific voice commands only when we're on the admin page.
   */
  if (isAdmin) {
    commands.push(
      { command: ["Go to Admin", "Admin", "Go admin", "Admin Page"], callback: () => router.push("/admin") }
    )
  }

  if (isOnAdminPages) {
    commands.push(
      { command: ["Go to Non Admin", "Non Admin", "Go Non Admin", "Leave Admin", "Exit Admin"], callback: () => router.push("/") },
      { command: ["Go to Manage Admins", "Manage Admins", "Admin Management"], callback: () => router.push("/admin/manage-admins") },
      { command: ["Go to Account", "Account", "Account Page"], callback: () => router.push("/admin/account") },
    );
  } else if (user) {
    // User-specific voice commands
    commands.push(
      { command: ["Go to Favo(u)rites", "Favo(u)rites", "Your Games", "Go to Your Games"], callback: () => router.push("/favourites") },
      { command: ["Go to Account", "Account", "Account Page"], callback: () => router.push("/account") },
    );
  } else if (guest) {
    // No voice command for "Your Games" or "Account" for guests
  }
  
  const { browserSupportsSpeechRecognition, transcript, listening } = useSpeechRecognition({ commands });
  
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
        {!showPopup && (
          <button
            className={styles["menu-toggle"]}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <div className={`${styles.bar} ${menuOpen ? styles.bar1open : ""}`}></div>
            <div className={`${styles.bar} ${menuOpen ? styles.bar2open : ""}`}></div>
            <div className={`${styles.bar} ${menuOpen ? styles.bar3open : ""}`}></div>
          </button>
        )}

        {/* Logo and brand name */}
        <Link
          tabIndex={0}
          href={isOnAdminPages ? "/admin" : "/"}
          className={styles["logo-section"]}
          aria-label={isOnAdminPages ? "Admin home" : "Home page"}
        >
          <div className={styles["logo-icon"]}>
            <div className={styles["gamepad-icon-wrapper"]} aria-hidden="true">
              {/* <GamepadIcon color="var(--title)"/> */}
              <GamepadIcon />
            </div>
          </div>
          <span className={styles["logo-text"]}>{"Access Play"}</span>
        </Link>

        {/* Desktop navigation links */}
        <div className={styles["nav-links"]}>
          <button
            onClick={() => setShowPopup(true)}
            className={styles["nav-link"]}
            aria-label="Open accessibility settings"
          >
            Accessibility
          </button>
        {isOnAdminPages ? (
          // Admin navigation
          <>
            <Link href="/" className={styles["nav-link"]} aria-label="User Home">User Home</Link>
            <Link href="/admin/manage-admins" className={styles["nav-link"]} aria-label="Manage Admins">Manage Admins</Link>
            <Link href="/admin/about" className={styles["nav-link"]} aria-label="About">About</Link>

            {/* Profile Section (Admin Pages Also) */}
            <div className={styles["profile-section"]}>
              <Link href="/admin/account" className={styles["nav-link"]} aria-label="Account details">Account Details</Link>
              <Link href="/admin/account" aria-label="Profile Picture">
                <img src="/default.png" alt="User profile" className={styles["profile-pic"]} />
              </Link>
            </div>
          </>
        ) : guest ? (
            // Guest navigation
            <>
              <Link href="/games" className={styles["nav-link"]} aria-label="Games">Games</Link>
              <Link href="/about" className={styles["nav-link"]} aria-label="About">About</Link>
              <Link href="/login" aria-label="Sign in to your account">
                <button className={styles["signin-btn"]}>Sign In</button>
              </Link>
            </>
          ) : user ? (
            // User-specific links
            <>
              <Link href="/favourites" className={styles["nav-link"]} aria-label="Your Games">Your Games</Link>
              <Link href="/games" className={styles["nav-link"]} aria-label="Games">Games</Link>
              <Link href="/about" className={styles["nav-link"]} aria-label="About">About</Link>
              <div className={styles["profile-section"]}>
                <Link href="/account" className={styles["nav-link"]} aria-label="Account details">Account Details</Link>
                <Link href="/account" aria-label="Profile Picture">
                  <img src="/default.png" alt="User profile" className={styles["profile-pic"]} />
                </Link>
              </div>
            </>
          ) : isAdmin ? (
            // Admin-specific links
            <>
              <Link href="/admin" className={styles["nav-link"]} aria-label="Admin">Admin</Link>
              <Link href="/favourites" className={styles["nav-link"]} aria-label="Your Games">Your Games</Link>
              <Link href="/games" className={styles["nav-link"]} aria-label="Games">Games</Link>
              <Link href="/about" className={styles["nav-link"]} aria-label="About">About</Link>
              <div className={styles["profile-section"]}>
                <Link href="/account" className={styles["nav-link"]} aria-label="Account details">Account Details</Link>
                <Link href="/account" aria-label="Profile Picture">
                  <img src="/default.png" alt="User profile" className={styles["profile-pic"]} />
                </Link>
              </div>
            </>
          ) : null}
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div id="mobile-menu" className={styles["mobile-menu"]} role="menu" aria-label="Mobile navigation">
          {isOnAdminPages ? (
            <>
              <Link href="/" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>User Home</Link>
              <Link href="/admin/manage-admins" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Manage Admins</Link>
              <Link href="/about" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>About</Link>
              <Link href="/account" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Account Details</Link>
            </>
          ) : guest ? (
            // Guest mobile menu
            <>
              <Link href="/games" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Games</Link>
              <Link href="/about" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>About</Link>
              <Link href="/login" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Sign In</Link>
            </>
          ) : user ? (
            // User-specific mobile menu
            <>
              <button onClick={() => setShowPopup(true)} className={styles["nav-link"]} aria-label="Open accessibility settings">Accessibility</button>
              <Link href="/favourites" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Your Games</Link>
              <Link href="/games" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Games</Link>
              <Link href="/about" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>About</Link>
              <Link href="/account" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Account Details</Link>
            </>
          ) : isAdmin ? (
            // Admin-specific mobile menu
            <>
              <button onClick={() => {setShowPopup(true); setMenuOpen(false)}} className={styles["mobile-link"]}  aria-label="Open accessibility settings" >Accessibility</button>
              <Link href="/admin" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Admin</Link>
              <Link href="/favourites" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Your Games</Link>
              <Link href="/games" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Games</Link>
              <Link href="/about" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>About</Link>
              <Link href="/account" className={styles["mobile-link"]} role="menuitem" onClick={() => setMenuOpen(false)}>Account Details</Link>
            </>
          ) : null}
        </div>
      )}
      {/* <p style={{position: 'absolute', top: '100px', left: '20px', color: 'red'}}>
        {listening ? transcript : "Nothing"}
      </p> */}
      {showPopup && (
        <FontColorPopup onClose={() => setShowPopup(false)}/>
      )}

    </header>
  );
}
