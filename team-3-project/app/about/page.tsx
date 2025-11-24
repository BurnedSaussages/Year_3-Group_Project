"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import EyeIcon from "@/components/icons/eyeIcon";
import EarIcon from "@/components/icons/earIcon";
import HandIcon from "@/components/icons/handIcon";
import BrainIcon from "@/components/icons/brainIcon";
import GamepadIcon from "@/components/icons/gamepadIcon";

export default function Page() {
    const router = useRouter();

    const [textSize, setTextSize] = useState<"normal" | "large" | "xl">("normal");
    const [isListening, setIsListening] = useState(false);
    const [voiceFeedback, setVoiceFeedback] = useState("");

    const socketRef = useRef<WebSocket | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // APPLY TEXT SIZE
    useEffect(() => {
        const root = document.documentElement;
        root.classList.remove("text-base", "text-lg", "text-xl");
        if (textSize === "normal") root.classList.add("text-base");
        if (textSize === "large") root.classList.add("text-lg");
        if (textSize === "xl") root.classList.add("text-xl");
    }, [textSize]);


    // ====================== START LISTENING ======================
    const startListening = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const socket = new WebSocket(
                "wss://api.deepgram.com/v1/listen?model=nova-2&language=en-US&smart_format=true",
                ["token", "f1fcb5030273efedc2784214b34fb315b518f557"]
            );

            socket.onopen = () => {
                const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
                mediaRecorderRef.current = mediaRecorder;

                mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
                        socket.send(event.data);
                    }
                };

                mediaRecorder.start(250);

                setIsListening(true);
                setVoiceFeedback("Listening… Say “Hey Access”");
                speak("Voice control activated. I'm listening.");
            };

            socket.onmessage = (message) => {
                const data = JSON.parse(message.data);

                if (data.type === "Results" && data.is_final) {
                    const transcript = data.channel?.alternatives?.[0]?.transcript || "";

                    const cleaned = transcript
                        .toLowerCase()
                        .replace(/[^\w\s]/g, "")
                        .replace(/\s+/g, " ")
                        .trim();

                    console.log("Command received:", cleaned);

                    if (cleaned.length > 0) {
                        setVoiceFeedback(`Heard: "${cleaned}"`);
                        setTimeout(() => setVoiceFeedback(""), 4000);
                        handleVoiceCommand(cleaned);
                    }
                }
            };

            socket.onerror = (err) => {
                console.error("Deepgram error:", err);
                setVoiceFeedback("Voice error – try again");
                stopListening();
            };

            socket.onclose = () => setIsListening(false);

            socketRef.current = socket;
        } catch (err) {
            console.error("Mic access denied:", err);
            setVoiceFeedback("Please allow microphone access");
            speak("Please allow microphone access");
        }
    };

    // ====================== STOP LISTENING ======================
    const stopListening = () => {
        mediaRecorderRef.current?.stop();
        streamRef.current?.getTracks().forEach(track => track.stop());
        socketRef.current?.close();

        mediaRecorderRef.current = null;
        streamRef.current = null;
        socketRef.current = null;

        setIsListening(false);
        setVoiceFeedback("");
    };

    const toggleListening = () => {
        if (isListening) {
            stopListening();
            speak("Voice control turned off");
        } else {
            startListening();
        }
    };


    // ====================== COMMAND HANDLER ======================
    const handleVoiceCommand = (command: string) => {
        console.log("Command received:", command);

        // Wake phrase
        if (
            command.includes("hey access") ||
            command.includes("hello access")
        ) {
            speak("Yes, I'm here.");
            return;
        }

        // Navigation
        if (
            command.includes("sign in") ||
            command.includes("login") ||
            command.includes("log in") ||
            command.includes("create account")
        ) {
            speak("Opening sign in page");
            router.push("/login");
            return;
        }

        if (
            command.includes("explore games") ||
            command.includes("show games") ||
            command.includes("games")
        ) {
            speak("Opening games directory");
            router.push("/games");
            return;
        }

        // Text size up
        if (command.includes("larger") || command.includes("increase")) {
            if (textSize === "normal") setTextSize("large");
            else if (textSize === "large") setTextSize("xl");
            speak("Text size increased");
            return;
        }

        // Text size down
        if (
            command.includes("smaller") ||
            command.includes("decrease") ||
            command.includes("normal size")
        ) {
            if (textSize === "xl") setTextSize("large");
            else if (textSize === "large") setTextSize("normal");
            speak("Text size decreased");
            return;
        }

        // Turn off
        if (
            command.includes("stop listening") ||
            command.includes("turn off")
        ) {
            stopListening();
            speak("Voice control turned off");
            return;
        }

        speak("I didn't catch that. Try commands like sign in or larger text.");
    };


    // ====================== SPEAK UTILITY ======================
    const speak = (text: string) => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.lang = "en-US";
            window.speechSynthesis.speak(utterance);
        }
    };

    // Cleanup
    useEffect(() => {
        return () => stopListening();
    }, []);


    // ====================== PAGE CONTENT (YOUR ABOUT PAGE) ======================

    return (
        <>
            {/* Prevent Tailwind purge */}
            <div className="hidden text-base text-lg text-xl text-2xl text-3xl"></div>

            {/* Skip link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only fixed top-4 left-4 z-50 bg-white text-[var(--blue-main)] px-6 py-3 rounded-lg shadow-2xl font-bold hover:shadow-xl transition"
            >
                Skip to main content
            </a>

            {/* Voice UI */}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
                {voiceFeedback && (
                    <div className="bg-black/90 text-white px-6 py-4 rounded-2xl shadow-2xl text-base font-medium max-w-xs border border-white/20">
                        {voiceFeedback}
                    </div>
                )}

                <button
                    onClick={toggleListening}
                    aria-label={isListening ? "Stop voice control" : "Start voice control"}
                    className={`w-20 h-20 rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 ${
                        isListening
                            ? "bg-gradient-to-r from-red-600 to-pink-600 animate-pulse ring-8 ring-red-500/30"
                            : "bg-gradient-to-r from-[var(--blue-main)] to-[var(--purple-main)]"
                    }`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none"
                         viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                    </svg>
                </button>

                <p className="text-sm bg-white/95 px-4 py-2 rounded-full text-gray-800 font-medium shadow-lg">
                    Say “Hey Access”
                </p>
            </div>


            {/* ----------------------- YOUR ABOUT PAGE CONTENT ----------------------- */}

            <div className="min-h-screen flex flex-col bg-white">
                <main id="main-content">
                    {/* HERO */}
                    <section className="relative w-full bg-gradient-to-br from-[var(--blue-main)] to-[var(--purple-main)] text-white py-20 px-10 md:px-16">
                        <div className="max-w-6xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-12">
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

                            {/* Text size controls */}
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
                                        }`}>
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
                                        }`}>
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
                                        }`}>
                                        A
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* OUR MISSION */}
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

                    {/* ACCESSIBILITY FEATURES GRID */}
                    <section className="py-20 px-8 bg-white">
                        <div className="max-w-6xl mx-auto">
                            <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">Accessibility Is at Our Core</h2>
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

                    {/* CTA */}
                    <section className="py-20 px-8 bg-gradient-to-r from-[var(--blue-main)] to-[var(--purple-main)] text-white">
                        <div className="max-w-4xl mx-auto text-center">
                            <h2 className="text-4xl md:text-5xl font-bold mb-8">Join the Movement</h2>
                            <p className="text-xl opacity-90 mb-12 leading-relaxed">
                                Whether you're a player with accessibility needs, a developer passionate about inclusive design,
                                or an ally who believes gaming should welcome everyone — you're in the right place.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-6 justify-center">
                                <button
                                    onClick={() => (window.location.href = "/login")}
                                    className="px-10 py-4 bg-white text-[var(--blue-main)] font-bold rounded-full hover:shadow-xl transition text-lg"
                                >
                                    Sign In / Create Free Account
                                </button>
                                <button
                                    onClick={() => (window.location.href = "/games")}
                                    className="px-10 py-4 bg-white/20 backdrop-blur-sm border border-white/30 font-bold rounded-full hover:bg-white/30 transition text-lg"
                                >
                                    Explore Games
                                </button>
                            </div>
                        </div>
                    </section>
                </main>

                {/* FOOTER */}
                <footer className="bg-gray-900 text-white py-12 px-8 mt-auto">
                    <div className="max-w-6xl mx-auto text-center">
                        <div className="flex items-center justify-center mb-6">
                            <GamepadIcon className="w-10 h-10 mr-3" aria-hidden="true" />
                            <span className="text-2xl font-bold">Access Play</span>
                        </div>
                        <p className="text-gray-400">© 2025 Access Play. Made with love for inclusive gaming.</p>
                    </div>
                </footer>
            </div>
        </>
    );
}
