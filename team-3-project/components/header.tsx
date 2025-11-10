"use client";

import { useEffect } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useRouter } from "next/navigation";
import "../app/globals.css";
import Link from "next/link";
import GamepadIcon from "./icons/gamepadIcon";
import styles from "../styles/navbar.module.css";

export default function Header() {
  const router = useRouter();
  const isLoggedIn = true;

  const commands: any[] = [
    {
      command: ["Go to Home", "Home", "Go home"],
      callback: () => router.push("/")
    },
    {
      command: ["Go to Games", "Games", "Go games"],
      callback: () => router.push("/games")
    },
    {
      command: ["Go to About", "About", "Go about"],
      callback: () => router.push("/about")
    }
  ];

  if (isLoggedIn) {
    commands.push(
      {
        command: [
          "Go to Your Games",
          "Go to Favourites",
          "Favourites",
          "Go Favourites",
          "Your Games",
          "Your Favourites"
        ],
        callback: () => router.push("/favourites"),
        matchInterim: true
      },
      {
        command: ["Go to Account", "Go to Account Details", "Account Details", "Account"],
        callback: () => router.push("/account")
      }
    );
  } else {
    commands.push({
      command: ["Go to Sign in", "Go to Log in", "Sign in", "Log in"],
      callback: () => router.push("/login")
    });
  }

  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } =
    useSpeechRecognition({ commands });

  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  return (
    <nav className={styles["nav-container"]}>
      <Link href="/" className={styles["logo-section"]} aria-label="Home page">
        <div className={styles["logo-icon"]}>
          <div className={styles["gamepad-icon-wrapper"]}>
            <GamepadIcon />
          </div>
        </div>
        <span className={styles["logo-text"]}>Access Play</span>
      </Link>

      <div className={styles["nav-links"]}>
        {isLoggedIn && (
          <Link href="/liked" className={styles["nav-link"]} aria-label="Your Favourite Games">Your Games</Link>
        )}
        <Link href="/games" className={styles["nav-link"]} aria-label="Games">Games</Link>
        <Link href="/about" className={styles["nav-link"]} aria-label="About">About</Link>
        {isLoggedIn ? (
          <div className={styles["profile-section"]}>
            <Link href="/account" className={styles["nav-link"]} aria-label="Account Details">Account Details</Link>
            <img src="/default.png" alt="Profile" className={styles["profile-pic"]} />
          </div>
        ) : (
          <Link href="/login" aria-label="Log in"> 
            <button className={styles["signin-btn"]}>Sign In</button>
          </Link>
        )}
      </div>
    </nav>
  );
}
