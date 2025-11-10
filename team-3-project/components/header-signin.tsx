"use client"; // Now this is the client component

import "../app/globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GamepadIcon from "./icons/gamepadIcon";
import styles from "../styles/navbar.module.css";

export default function Header() {
  const pathname = usePathname();
  const hideNavbar = pathname === "/login" || pathname === "/signup";

  if (hideNavbar) return null;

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
        <Link href="/games" className={styles["nav-link"]}>Games</Link>
        <Link href="/about" className={styles["nav-link"]}>About</Link>
        <Link href="/login">
          <button className={styles["signin-btn"]}>Sign In</button>
        </Link>
      </div>
    </nav>
  );
}
