"use client";
import React, { useState, useEffect } from "react";
import EyeIcon from "@/components/icons/eyeIcon";
import EarIcon from "@/components/icons/earIcon";
import HandIcon from "@/components/icons/handIcon";
import BrainIcon from "@/components/icons/brainIcon";
import GamepadIcon from "@/components/icons/gamepadIcon";

export default function Page() {
    // ===========================================================================
    // STATE: Text size selector (normal | large | xl)
    // ===========================================================================
    const [textSize, setTextSize] = useState<"normal" | "large" | "xl">("normal");

    // Mapping for Tailwind text size classes
    const textSizeClasses = {
        normal: "text-base",   // 16px
        large: "text-lg",      // 18px
        xl: "text-xl",         // 20px base + bold where needed
    };

    // ===========================================================================
    // EFFECT: Apply selected text size globally to <html> so it affects ALL text
    //         (including hero, footer, and sections with their own backgrounds)
    // ===========================================================================
    useEffect(() => {
        // Remove all possible text size classes first
        document.documentElement.classList.remove("text-base", "text-lg", "text-xl");
        // Add the active one
        document.documentElement.classList.add(textSizeClasses[textSize]);
    }, [textSize]);

    // ===========================================================================
    // SKIP TO MAIN CONTENT LINK (WCAG 2.4.1)
    // Visible only when focused – essential for keyboard & screen reader users
    // ===========================================================================
    return (
        <>
            {/* Skip link – first focusable element on the page */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only fixed top-4 left-4 z-50 bg-white text-[var(--blue-main)] px-6 py-3 rounded-lg shadow-2xl font-bold hover:shadow-xl transition"
            >
                Skip to main content
            </a>

            {/* Global focus styles – add once (you can put this in globals.css instead) */}
            <style jsx global>{`
        :focus-visible {
          outline: 3px solid #60a5fa;
          outline-offset: 2px;
        }
        /* Special override for white buttons on colored backgrounds */
        button:focus-visible {
          outline: 3px solid white;
        }
      `}</style>

            {/* ===========================================================================
          PAGE WRAPPER – no text size class here anymore (handled globally)
      =========================================================================== */}
            <div className="min-h-screen flex flex-col bg-white">

                {/* ===========================================================================
            MAIN CONTENT – target for skip link (WCAG compliance)
        =========================================================================== */}
                <main id="main-content">

                    {/* ============================================== */}
                    {/* HERO SECTION – Matches login page design */}
                    {/* ============================================== */}
                    <section className="relative w-full bg-gradient-to-br from-[var(--blue-main)] to-[var(--purple-main)] text-white py-20 px-10 md:px-16">
                        <div className="max-w-6xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-12">
                            {/* Left: Title & description */}
                            <div className="text-center md:text-left flex-1">
                                <div className="flex items-center justify-center md:justify-start mb-8">
                                    <div className="bg-white/20 rounded-full p-5 mr-4">
                                        <GamepadIcon className="w-16 h-16" aria-hidden="true" />
                                    </div>
                                    <h1 className="text-5xl md:text-6xl font-bold">Access Play</h1>
                                </div>

                                <p className="text-2xl opacity-90 mb-8">
                                    Gaming should be for <span className="underline decoration-white/50">everyone</span>.
                                </p>

                                <p className="text-lg max-w-2xl opacity-80 leading-relaxed">
                                    Access Play is a platform dedicated to discovering, sharing, and celebrating video games that are truly accessible —
                                    no matter your visual, hearing, motor, or cognitive abilities.
                                </p>
                            </div>

                            {/* Right: Text size accessibility control (same as login page) */}
                            <div className="mt-10 md:mt-0">
                                <p className="text-sm opacity-80 mb-3 text-center md:text-left">Adjust text size</p>
                                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full p-2 border border-white/20">
                                    <button
                                        onClick={() => setTextSize("normal")}
                                        aria-label="Normal text size"
                                        aria-pressed={textSize === "normal"}
                                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                            textSize === "normal"
                                                ? "bg-white text-[var(--blue-main)] shadow-md"
                                                : "text-white hover:bg-white/20"
                                        }`}
                                    >
                                        A
                                    </button>
                                    <button
                                        onClick={() => setTextSize("large")}
                                        aria-label="Large text size"
                                        aria-pressed={textSize === "large"}
                                        className={`px-4 py-2 rounded-full text-lg font-medium transition-all ${
                                            textSize === "large"
                                                ? "bg-white text-[var(--blue-main)] shadow-md"
                                                : "text-white hover:bg-white/20"
                                        }`}
                                    >
                                        A
                                    </button>
                                    <button
                                        onClick={() => setTextSize("xl")}
                                        aria-label="Extra large text size"
                                        aria-pressed={textSize === "xl"}
                                        className={`px-4 py-2 rounded-full text-xl font-bold transition-all ${
                                            textSize === "xl"
                                                ? "bg-white text-[var(--blue-main)] shadow-md"
                                                : "text-white hover:bg-white/20"
                                        }`}
                                    >
                                        A
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ============================================== */}
                    {/* OUR MISSION */}
                    {/* ============================================== */}
                    <section className="py-20 px-8 bg-gray-50">
                        <div className="max-w-6xl mx-auto text-center">
                            <h2 className="text-4xl font-bold text-gray-900 mb-8">Our Mission</h2>
                            <p className="text-xl text-gray-700 max-w-4xl mx-auto leading-relaxed">
                                Over <strong>1 billion people</strong> worldwide live with some form of disability.
                                Yet most games are built without them in mind.
                            </p>
                            <p className="text-xl text-gray-700 max-w-4xl mx-auto mt-6 leading-relaxed">
                                Access Play exists to change that — by shining a light on incredible accessible games,
                                helping developers reach underserved players, and building a community where <em>everyone belongs</em>.
                            </p>
                        </div>
                    </section>

                    {/* ============================================== */}
                    {/* ACCESSIBILITY FEATURES GRID */}
                    {/* ============================================== */}
                    <section className="py-20 px-8 bg-white">
                        <div className="max-w-6xl mx-auto">
                            <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
                                Accessibility Is at Our Core
                            </h2>
                            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
                                {[
                                    { Icon: EyeIcon, title: "Visual", desc: "Colorblind modes, screen reader support, high-contrast options, and full audio navigation" },
                                    { Icon: EarIcon, title: "Hearing", desc: "Visual alerts, subtitles for all audio, sound-free gameplay modes" },
                                    { Icon: HandIcon, title: "Motor", desc: "One-handed controls, remappable inputs, assist modes, eye-tracking support" },
                                    { Icon: BrainIcon, title: "Cognitive", desc: "Simple UI, reduced complexity toggles, clear instructions, no time pressure" },
                                ].map(({ Icon, title, desc }) => (
                                    <div key={title} className="text-center">
                                        <div className="bg-[var(--blue-main)]/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
                                            <Icon className="w-12 h-12 text-[var(--blue-main)]" aria-hidden="true" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-900 mb-3">{title}</h3>
                                        <p className="text-gray-600 leading-relaxed">{desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ============================================== */}
                    {/* CALL TO ACTION – Now uses real <button> elements */}
                    {/* ============================================== */}
                    <section className="py-20 px-8 bg-gradient-to-r from-[var(--blue-main)] to-[var(--purple-main)] text-white">
                        <div className="max-w-4xl mx-auto text-center">
                            <h2 className="text-4xl md:text-5xl font-bold mb-8">Join the Movement</h2>
                            <p className="text-xl opacity-90 mb-12 leading-relaxed">
                                Whether you're a player with accessibility needs, a developer passionate about inclusive design,
                                or an ally who believes gaming should welcome everyone — you're in the right place.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-6 justify-center">
                                {/* Primary CTA – navigates to login page */}
                                <button
                                    onClick={() => (window.location.href = "/login")}
                                    className="px-10 py-4 bg-white text-[var(--blue-main)] font-bold rounded-full hover:shadow-xl transition text-lg cursor-pointer"
                                >
                                    Sign In / Create Free Account
                                </button>

                                {/* Secondary CTA */}
                                <button
                                    onClick={() => (window.location.href = "/games")}
                                    className="px-10 py-4 bg-white/20 backdrop-blur-sm border border-white/30 font-bold rounded-full hover:bg-white/30 transition text-lg cursor-pointer"
                                >
                                    Explore Games →
                                </button>
                            </div>
                        </div>
                    </section>
                </main>

                {/* ============================================== */}
                {/* FOOTER */}
                {/* ============================================== */}
                <footer className="bg-gray-900 text-white py-12 px-8 mt-auto">
                    <div className="max-w-6xl mx-auto text-center">
                        <div className="flex items-center justify-center mb-6">
                            <GamepadIcon className="w-10 h-10 mr-3" aria-hidden="true" />
                            <span className="text-2xl font-bold">Access Play</span>
                        </div>
                        <p className="text-gray-400">© 2025 Access Play. Made with ❤️ for inclusive gaming.</p>
                    </div>
                </footer>
            </div>
        </>
    );
}