"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Custom SVG icons representing different accessibility features
import EyeIcon from "@/components/icons/eyeIcon";
import EarIcon from "@/components/icons/earIcon";
import HandIcon from "@/components/icons/handIcon";
import BrainIcon from "@/components/icons/brainIcon"; // Note: was incorrectly named gamepadIcon before
import GamepadIcon from "@/components/icons/gamepadIcon";
import styles from "@/styles/login.module.css"

export default function Page() {
    // ===================================================================
    // STATE MANAGEMENT
    // ===================================================================

    // Toggle between Sign In and Sign Up modes
    const [mode, setMode] = useState<"signin" | "signup">("signin");

    // Form field states
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState(""); // Only used in signup
    const [repeatPassword, setRepeatPassword] = useState(""); // Only used in signup

    // UI feedback states
    const [error, setError] = useState(""); // Global form error message
    const [loading, setLoading] = useState(false); // Submit button loading state

    // Forgot Password Modal states
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotStatus, setForgotStatus] = useState<"idle" | "loading" | "sent">("idle");
    const [forgotError, setForgotError] = useState("");

    // Accessibility: Dynamic text size adjustment (for visual impairments)
    const [textSize, setTextSize] = useState<"normal" | "large" | "xl">("normal");

    // ===================================================================
    // NEXT.JS ROUTING & URL PARAMS
    // ===================================================================

    const router = useRouter();
    const searchParams = useSearchParams();
    // Allows redirecting user after login (e.g., from a protected page)
    const redirectTo = searchParams.get("redirectTo") || "/";

    // Refs for accessibility focus management
    const formRef = useRef<HTMLFormElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    // ===================================================================
    // EFFECT: Check if user is already logged in
    // ===================================================================

    useEffect(() => {
        // On page load, check if session exists via /api/auth/me
        fetch("/api/auth/me", { credentials: "include" })
            .then((r) => {
                console.log("redir? " + r.statusText);
                if (r.ok) {
                    // User is authenticated → redirect immediately
                    router.replace(decodeURIComponent(redirectTo));
                }
            })
            .catch(() => {
                // Silently ignore network errors (user likely not logged in)
            });
    }, [router, redirectTo]);

    // ===================================================================
    // EFFECT: Trap focus inside Forgot Password modal (WCAG compliance)
    // ===================================================================

    useEffect(() => {
        if (!showForgotModal) return;

        // Find all focusable elements inside the modal
        const focusable = modalRef.current?.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable?.[0] as HTMLElement;
        const last = focusable?.[focusable.length - 1] as HTMLElement;

        const handleTab = (e: KeyboardEvent) => {
            if (e.key === "Tab") {
                // Shift + Tab on first element → go to last
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last?.focus();
                }
                // Tab on last element → go to first
                else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first?.focus();
                }
            }
            // Allow closing modal with Escape key
            if (e.key === "Escape") setShowForgotModal(false);
        };

        // Auto-focus first input when modal opens
        first?.focus();
        document.addEventListener("keydown", handleTab);

        // Cleanup listener on unmount/close
        return () => document.removeEventListener("keydown", handleTab);
    }, [showForgotModal]);

    // ===================================================================
    // HANDLE FORM SUBMISSION (Sign In / Sign Up)
    // ===================================================================

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        // === Signup-specific validation ===
        if (mode === "signup") {
            if (!username.trim()) {
                setError("Username required");
                setLoading(false);
                return;
            }
            if (password !== repeatPassword) {
                setError("Passwords do not match");
                setLoading(false);
                return;
            }
            if (password.length < 6) {
                setError("Password must be at least 6 characters");
                setLoading(false);
                return;
            }
        }

        // Choose correct API endpoint and payload
        const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/signup";
        const body = mode === "signin"
            ? { email, password }
            : { username, email, password };

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                credentials: "include", // Important for session cookies
            });

            const data = await res.json();

            if (!res.ok) {
                // Server returned error (e.g. invalid credentials)
                setError(data.error || "Something went wrong");
                setLoading(false);
                return;
            }

            // Success → redirect to intended page and refresh session
            router.push(decodeURIComponent(redirectTo));
            router.refresh();
        } catch (err) {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    // ===================================================================
    // HANDLE FORGOT PASSWORD REQUEST
    // ===================================================================

    async function handleForgotPassword(e: React.FormEvent) {
        e.preventDefault();
        setForgotError("");
        setForgotStatus("loading");

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: forgotEmail }),
            });

            if (res.ok) {
                setForgotStatus("sent"); // Show success message
            } else {
                const data = await res.json();
                setForgotError(data.error || "Something went wrong");
                setForgotStatus("idle");
            }
        } catch {
            setForgotError("Network error. Please try again.");
            setForgotStatus("idle");
        }
    }

    // ===================================================================
    // DYNAMIC TEXT SIZE CLASSES (Accessibility Feature)
    // ===================================================================

    const textSizeClasses = {
        normal: "text-base",   // Default size
        large:  "text-lg",     // Larger text
        xl:     "text-xl",     // Extra large
    };

    // ===================================================================
    // RENDER UI
    // ===================================================================

    return (
        <>
          <div className={styles.pageContainer}>
            
            {/* LEFT PANEL – Hero Section */}
            <div className={styles.heroPanel}>
              <div className={styles.logoContainer}>
                <div className={styles.logoWrapper}>
                  <GamepadIcon className={styles.heroIcon} aria-hidden="true" />
                </div>
                <h1 className={styles.heroTitle}>Access Play</h1>
              </div>
              <p className={styles.heroSubtitle}>Gaming for everyone</p>
      
              <ul className={styles.accessibilityList} role="list">
                {[
                  { Icon: EyeIcon, title: "Visual Accessibility", desc: "Games designed for blind and visually impaired players" },
                  { Icon: EarIcon, title: "Hearing Support", desc: "Audio-free gaming experiences for deaf players" },
                  { Icon: HandIcon, title: "Motor Accessibility", desc: "Games adapted for limited mobility" },
                  { Icon: BrainIcon, title: "Cognitive Support", desc: "Simple, clear interfaces for all cognitive abilities" },
                ].map(({ Icon, title, desc }) => (
                  <li key={title} className={styles.accessibilityItem}>
                    <Icon color={"var(--title)"} className={styles.accessibilityIcon} aria-hidden="true" />
                    <div className={styles.accessibilityText}>
                      <p className={styles.accessibilityTitle}>{title}</p>
                      <p className={styles.accessibilityDesc}>{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
      
            {/* RIGHT PANEL – Auth Form */}
            <div className={styles.authPanel}>
              
              {/* Sign In / Sign Up Toggle */}
              <div className={styles.toggleContainer}>
                <button
                  onClick={() => setMode("signin")}
                  aria-pressed={mode === "signin"}
                  className={`${styles.toggleButton} ${mode === "signin" ? styles.toggleActive : styles.toggleInactive}`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setMode("signup")}
                  aria-pressed={mode === "signup"}
                  className={`${styles.toggleButton} ${mode === "signup" ? styles.toggleActive : styles.toggleInactive}`}
                >
                  Sign Up
                </button>
              </div>
      
              <div className={styles.welcomeContainer}>
                <h2 className={styles.welcomeTitle}>
                  {mode === "signin" ? "Welcome back" : "Welcome"}
                </h2>
                <p className={styles.welcomeSubtitle}>
                  {mode === "signin" ? "Sign in" : "Sign up"} to discover accessible games tailored for you
                </p>
              </div>
      
              {error && <div role="alert" className={styles.errorText}>{error}</div>}
      
              <form ref={formRef} onSubmit={handleSubmit} className={styles.form}>
                {mode === "signup" && (
                  <div className={styles.formGroup}>
                    <label htmlFor="username" className={styles.formLabel}>Username</label>
                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      disabled={loading}
                      placeholder="Choose a username"
                      className={styles.inputField}
                    />
                  </div>
                )}
      
                <div className={styles.formGroup}>
                  <label htmlFor="email" className={styles.formLabel}>Email address</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    placeholder="you@example.com"
                    className={styles.inputField}
                  />
                </div>
      
                <div className={styles.formGroup}>
                  <label htmlFor="password" className={styles.formLabel}>Password</label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    placeholder="••••••••"
                    className={styles.inputField}
                  />
                </div>
      
                {mode === "signup" && (
                  <div className={styles.formGroup}>
                    <label htmlFor="repeatPassword" className={styles.formLabel}>Repeat Password</label>
                    <input
                      id="repeatPassword"
                      type="password"
                      value={repeatPassword}
                      onChange={(e) => setRepeatPassword(e.target.value)}
                      required
                      disabled={loading}
                      placeholder="••••••••"
                      className={styles.inputField}
                    />
                  </div>
                )}
      
                <div className={styles.rememberForgotContainer}>
                  <label className={styles.rememberLabel}>
                    <input type="checkbox" className={styles.checkbox} />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className={styles.forgotButton}
                  >
                    Forgot password?
                  </button>
                </div>
      
                <button type="submit" disabled={loading} className={styles.submitButton}>
                  {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
                </button>
              </form>
      
              <div className={styles.divider}>
                <span className={styles.dividerLine}></span>
                <span className={styles.dividerText}>Or continue with</span>
                <span className={styles.dividerLine}></span>
              </div>
      
              <div className={styles.oauthContainer}>
                <button
                  onClick={() => window.location.href = "/api/auth/mock-oauth?provider=google"}
                  className={`${styles.oauthButton} ${styles.oauthGoogle}`}
                >
                  <svg className={styles.oauthIcon} viewBox="0 0 24 24"></svg>
                  Google
                </button>
                <button
                  onClick={() => window.location.href = "/api/auth/mock-oauth?provider=apple"}
                  className={`${styles.oauthButton} ${styles.oauthApple}`}
                >
                  <svg className={styles.oauthIcon} viewBox="0 0 24 24" fill="currentColor"></svg>
                  Apple
                </button>
              </div>
            </div>
      
            {showForgotModal && (
              <div className={styles.modalOverlay} onClick={() => setShowForgotModal(false)}>
                <div ref={modalRef} className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                  {forgotStatus === "sent" ? (
                    <div className={styles.forgotSuccess}>
                      <div className={styles.successIconWrapper}>
                        <svg className={styles.successIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h3 className={styles.modalTitle}>Check your email</h3>
                      <p className={styles.modalText}>
                        If an account exists for <strong>{forgotEmail}</strong>, we've sent a password reset link.
                      </p>
                      <button
                        onClick={() => {
                          setShowForgotModal(false);
                          setForgotStatus("idle");
                          setForgotEmail("");
                        }}
                        className={styles.submitButton}
                      >
                        Back to Sign In
                      </button>
                    </div>
                  ) : (
                    <>
                      <h3 className={styles.modalTitle}>Forgot Password?</h3>
                      <p className={styles.modalText}>Enter your email and we'll send you a reset link.</p>
      
                      {forgotError && <p role="alert" className={styles.errorText}>{forgotError}</p>}
      
                      <form onSubmit={handleForgotPassword} className={styles.form}>
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          required
                          placeholder="your@email.com"
                          className={styles.inputField}
                          disabled={forgotStatus === "loading"}
                        />
                        <div className={styles.forgotButtons}>
                          <button
                            type="button"
                            onClick={() => {
                              setShowForgotModal(false);
                              setForgotStatus("idle");
                              setForgotError("");
                              setForgotEmail("");
                            }}
                            className={styles.cancelButton}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={forgotStatus === "loading" || !forgotEmail.includes("@")}
                            className={styles.submitButton}
                          >
                            {forgotStatus === "loading" ? "Sending..." : "Send Reset Link"}
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      );      
    }