"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";

// The clip runs 7.4s. At this speed all three shots still play, in about 3s.
const INTRO_SPEED = 2.5;

interface RetroDragonLoaderProps {
  type: "starter" | "casual";
  onComplete: () => void;
  show: boolean;
  dragonImageSrc?: string | null;
  fallbackTimeoutMs?: number;
}

export default function RetroDragonLoader({
  type,
  onComplete,
  show,
  dragonImageSrc: _dragonImageSrc = null,
  fallbackTimeoutMs,
}: RetroDragonLoaderProps) {
  const [isReturningVisitor, setIsReturningVisitor] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [canSkip, setCanSkip] = useState(false);

  const completedRef = useRef(false);
  const videoElRef = useRef<HTMLVideoElement | null>(null);

  // Keep a stable ref to onComplete so re-renders never clear timers
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    try {
      const hasVisited = sessionStorage.getItem("hasVisited");
      setIsReturningVisitor(!!hasVisited);
    } catch {
      setIsReturningVisitor(false);
    }
  }, []);

  const callCompleteOnce = useCallback(() => {
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  }, []);

  const handleSkip = useCallback(() => {
    if (videoElRef.current) {
      try {
        videoElRef.current.pause();
      } catch {
        // ignore
      }
    }
    setProgress(100);
    callCompleteOnce();
  }, [callCompleteOnce]);

  // Allow skipping after 0.4s of playback via button or Escape key
  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => setCanSkip(true), 400);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [show, handleSkip]);

  const videoSrc =
    type === "starter" && !isReturningVisitor
      ? "/videos/Lazy Loader - starter 1.mp4"
      : null;

  // Explicitly trigger play on mount to satisfy browser autoplay policies
  useEffect(() => {
    const video = videoElRef.current;
    if (!video || !videoSrc) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.defaultPlaybackRate = INTRO_SPEED;
    video.playbackRate = INTRO_SPEED;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        console.warn("Video autoplay prevented by browser:", err);
      });
    }
  }, [videoSrc]);

  // ── High-Precision 60 FPS RequestAnimationFrame Video Progress Tracker ─────
  useEffect(() => {
    if (!show || !videoSrc) return;
    const video = videoElRef.current;
    if (!video) return;

    let rafId: number;
    const loop = () => {
      if (video.duration && !video.paused) {
        const p = (video.currentTime / video.duration) * 100;
        setProgress((prev) => Math.max(prev, Math.min(100, p)));

        if (video.currentTime >= video.duration - 0.25 || p >= 98.5) {
          setVideoEnded(true);
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [show, videoSrc]);

  // Smooth progress increment when video is NOT present (casual / returning visitor)
  useEffect(() => {
    if (!show || videoSrc) return;
    const startTime = Date.now();
    const duration = fallbackTimeoutMs || 1400;
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const p = Math.min(100, (elapsed / duration) * 100);
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        callCompleteOnce();
      }
    }, 20);
    return () => clearInterval(interval);
  }, [show, videoSrc, fallbackTimeoutMs, callCompleteOnce]);

  // Guaranteed fallback safety net: dismiss after maxWait
  useEffect(() => {
    if (!show) {
      setProgress(0);
      setVideoEnded(false);
      completedRef.current = false;
      return;
    }

    const maxWait = fallbackTimeoutMs || (type === "starter" && !isReturningVisitor ? 4000 : 1500);
    const timer = setTimeout(() => {
      setProgress(100);
      callCompleteOnce();
    }, maxWait);

    return () => clearTimeout(timer);
  }, [show, type, isReturningVisitor, fallbackTimeoutMs, callCompleteOnce]);

  // When video naturally ends, smoothly advance to 100% and dismiss
  useEffect(() => {
    if (videoEnded) {
      setProgress(100);
      const timer = setTimeout(() => callCompleteOnce(), 120);
      return () => clearTimeout(timer);
    }
  }, [videoEnded, callCompleteOnce]);

  if (!show) return null;

  // Circular progress calculations (Radius = 48, Circumference = 2 * PI * 48 = 301.593)
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;
  const roundedProgress = Math.min(100, Math.round(progress));
  const isTripleDigit = roundedProgress >= 100;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        overflow: "hidden",
        backgroundColor: "#060608",
      }}
    >
      {/* ── Background video (crisp, zero-filter, GPU friendly) ── */}
      {videoSrc && (
        <video
          ref={(el) => { videoElRef.current = el; }}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "translateZ(0)",
            backgroundColor: "#060608",
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onEnded={() => {
            setProgress(100);
            setVideoEnded(true);
          }}
          onError={() => {
            setProgress(100);
            callCompleteOnce();
          }}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

      {/* ── Seamless Cinematic Vignette Overlay ──
          Focal center on dragon's head/fire (45% Y) while fading outer bounds to #060608 */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background: videoSrc
            ? "radial-gradient(circle at 50% 45%, rgba(6, 6, 8, 0.04) 0%, rgba(6, 6, 8, 0.32) 65%, rgba(6, 6, 8, 0.90) 100%)"
            : "rgba(6, 6, 8, 0.98)",
          zIndex: 5,
        }}
      />

      {/* ── Minimalist Frameless Loader — Shifted to Lower-Center (Torso / Chest Level) ──
          Leaves Charizard's head, horns, glowing eyes, and fire 100% unobstructed */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          padding: "0 20px",
          transform: "translateY(54px)",
        }}
      >
        {/* Precision Circular Gauge */}
        <div
          style={{
            position: "relative",
            width: 120,
            height: 120,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 14,
          }}
        >
          {/* Subtle warm ember glow backplate */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              width: 90,
              height: 90,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(245, 176, 65, 0.18) 0%, transparent 70%)",
              filter: "blur(8px)",
            }}
          />

          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            style={{
              position: "absolute",
              inset: 0,
              transform: "rotate(-90deg)",
            }}
            aria-hidden
          >
            <defs>
              <linearGradient id="flameProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF6DE" />
                <stop offset="35%" stopColor="#F5B041" />
                <stop offset="100%" stopColor="#D5722E" />
              </linearGradient>
            </defs>

            {/* Subtle outer accent hairline ring with 4 cardinal micro-notches */}
            <circle
              cx="60"
              cy="60"
              r="55"
              fill="none"
              stroke="rgba(252, 250, 239, 0.08)"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            {/* Cardinal ticks at 12, 3, 6, 9 o'clock */}
            <line x1="60" y1="1" x2="60" y2="5" stroke="rgba(245, 176, 65, 0.45)" strokeWidth="1.5" />
            <line x1="60" y1="115" x2="60" y2="119" stroke="rgba(245, 176, 65, 0.45)" strokeWidth="1.5" />
            <line x1="1" y1="60" x2="5" y2="60" stroke="rgba(245, 176, 65, 0.45)" strokeWidth="1.5" />
            <line x1="115" y1="60" x2="119" y2="60" stroke="rgba(245, 176, 65, 0.45)" strokeWidth="1.5" />

            {/* Inner muted track */}
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="rgba(252, 250, 239, 0.12)"
              strokeWidth="3"
            />

            {/* Active glowing progress stroke */}
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#flameProgressGrad)"
              strokeWidth="3.5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{
                transition: "stroke-dashoffset 80ms linear",
                filter: "drop-shadow(0 0 8px rgba(245, 176, 65, 0.65))",
              }}
            />
          </svg>

          {/* Centered High-Contrast Percentage with Ample Breathing Room */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 2,
              userSelect: "none",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-sora), system-ui, sans-serif",
                fontSize: isTripleDigit ? 26 : 28,
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: isTripleDigit ? "-0.04em" : "-0.02em",
                color: "#FCFAEF",
                textShadow: "0 2px 14px rgba(0, 0, 0, 0.95), 0 0 20px rgba(245, 176, 65, 0.5)",
                transition: "font-size 150ms ease",
              }}
            >
              {roundedProgress}
            </span>
            <span
              style={{
                fontFamily: "var(--font-sora), system-ui, sans-serif",
                fontSize: 12,
                fontWeight: 700,
                color: "#F5B041",
                textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
              }}
            >
              %
            </span>
          </div>
        </div>

        {/* Clean, Human Brand & Subtitle (No duplicate progress bars) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-sora), system-ui, sans-serif",
              fontSize: "clamp(13px, 3.2vw, 15px)",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#FCFAEF",
              textShadow: "0 2px 10px rgba(0, 0, 0, 0.95), 0 0 16px rgba(245, 176, 65, 0.35)",
              userSelect: "none",
            }}
          >
            Nishant Harkut
          </span>
          <span
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace, system-ui",
              fontSize: "clamp(10px, 2.5vw, 11px)",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(245, 176, 65, 0.8)",
              textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
              userSelect: "none",
            }}
          >
            Portfolio Experience
          </span>
        </div>
      </div>

      {/* ── Tactile Neubrutalist Skip Button ─────────────────────────────────── */}
      {canSkip && videoSrc && (
        <button
          type="button"
          onClick={handleSkip}
          style={{
            position: "absolute",
            bottom: "clamp(18px, 4vh, 28px)",
            right: "clamp(18px, 4vw, 28px)",
            zIndex: 30,
            padding: "9px 18px",
            fontFamily: "var(--font-sora), system-ui, sans-serif",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#FCFAEF",
            backgroundColor: "rgba(10, 11, 16, 0.88)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            border: "1.5px solid rgba(245, 176, 65, 0.6)",
            borderRadius: 6,
            boxShadow: "3px 3px 0px #D5722E, 0 4px 14px rgba(0,0,0,0.6)",
            cursor: "pointer",
            transition: "all 0.16s ease",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translate(2px, 2px)";
            e.currentTarget.style.boxShadow = "1px 1px 0px #D5722E";
            e.currentTarget.style.borderColor = "#F5B041";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translate(0, 0)";
            e.currentTarget.style.boxShadow = "3px 3px 0px #D5722E, 0 4px 14px rgba(0,0,0,0.6)";
            e.currentTarget.style.borderColor = "rgba(245, 176, 65, 0.6)";
          }}
        >
          <span>Skip Intro</span>
          <span
            className="hidden sm:inline-block"
            style={{
              fontSize: 10,
              padding: "2px 5px",
              borderRadius: 3,
              backgroundColor: "rgba(252, 250, 239, 0.12)",
              color: "#F5B041",
              fontFamily: "var(--font-jetbrains-mono), monospace",
            }}
          >
            ESC
          </span>
          <span
            className="sm:hidden"
            style={{
              color: "#F5B041",
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            ✕
          </span>
        </button>
      )}
    </motion.div>
  );
}
