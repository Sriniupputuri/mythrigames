"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Game } from "@/types";
import FavoriteButton from "@/components/FavoriteButton";

interface GamePlayerProps {
  game: Game;
}

export default function GamePlayer({ game }: GamePlayerProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [useCssRotate, setUseCssRotate] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sizeMB = useRef(Math.floor(Math.random() * 6) + 3);

  const likes    = Math.max(1, Math.round((game.plays ?? 0) * 0.008 / 1000));
  const dislikes = Math.max(1, Math.round((game.plays ?? 0) * 0.0011 / 1000));

  // Sync fullscreen state with browser Escape key
  useEffect(() => {
    const handler = () => {
      const isFullscreen = !!document.fullscreenElement;
      setFullscreen(isFullscreen);
      if (!isFullscreen) {
        setUseCssRotate(false);
        try {
          screen.orientation?.unlock?.();
        } catch {
          // ignore
        }
      }
    };
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Track narrow, portrait viewports so the CSS landscape-rotate fallback
  // (for browsers without Screen Orientation lock, e.g. iOS Safari) only
  // ever applies on mobile.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px) and (orientation: portrait)");
    const update = () => setIsPortraitMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const toggleFullscreen = async () => {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (o: string) => Promise<void>;
    };
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen?.();
      if (typeof orientation?.lock === "function") {
        try {
          await orientation.lock("landscape");
          setUseCssRotate(false);
        } catch {
          // Orientation lock denied/unsupported in this fullscreen context —
          // fall back to a CSS rotate so mobile still gets a landscape view.
          setUseCssRotate(true);
        }
      } else {
        // No Screen Orientation lock API at all (e.g. iOS Safari).
        setUseCssRotate(true);
      }
    } else {
      setUseCssRotate(false);
      try {
        screen.orientation?.unlock?.();
      } catch {
        // ignore
      }
      await document.exitFullscreen?.();
    }
  };

  const forceLandscape = fullscreen && useCssRotate && isPortraitMobile;

  // Simulated loading progress
  useEffect(() => {
    if (loaded) {
      setProgress(100);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    progressRef.current = 0;
    setProgress(0);
    intervalRef.current = setInterval(() => {
      const next = Math.min(93, progressRef.current + Math.random() * 9 + 1);
      progressRef.current = next;
      setProgress(Math.floor(next));
    }, 180);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [loaded, game.embedUrl]);

  // Detect CSP frame-ancestors blocking
  useEffect(() => {
    const handler = (e: SecurityPolicyViolationEvent) => {
      if (
        e.violatedDirective?.includes("frame-ancestors") ||
        e.blockedURI === game.embedUrl
      ) {
        setError(true);
        setLoaded(true);
      }
    };
    document.addEventListener("securitypolicyviolation", handler);
    return () => document.removeEventListener("securitypolicyviolation", handler);
  }, [game.embedUrl]);

  const BG     = "rgba(12,5,0,0.95)";
  const BORDER = "1px solid rgba(255,255,255,0.08)";

  const aspectRatio = game.embedWidth && game.embedHeight
    ? `${game.embedWidth} / ${game.embedHeight}`
    : "16 / 9";

  return (
    <div className="pt-2 pb-2 flex flex-col">
      {/* ── Connected block: top bar + iframe + info bar ─────────────── */}
      <div
        ref={containerRef}
        className="flex flex-col w-full"
        style={
          forceLandscape
            ? {
                position: "fixed",
                top: 0,
                left: "100%",
                width: "100vh",
                height: "100vw",
                transformOrigin: "top left",
                transform: "rotate(90deg)",
                overflow: "hidden",
                borderRadius: 0,
                margin: 0,
                maxWidth: "none",
                zIndex: 2147483647,
              }
            : { borderRadius: 12, overflow: "hidden", maxWidth: 960, margin: "0 auto" }
        }
      >

        {/* Top bar — title + progress */}
        {!fullscreen && (
          <div
            className="flex items-center gap-2 sm:gap-3 lg:gap-2 xl:gap-3 px-2 py-1.5 sm:px-3 sm:py-2 lg:px-2 lg:py-1.5 xl:px-3 xl:py-2"
            style={{ background: BG, borderBottom: BORDER }}
          >
            <span className="font-bold text-xs sm:text-sm lg:text-xs xl:text-sm text-white truncate flex-1">{game.title}</span>
            <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-1.5 xl:gap-2 shrink-0">
              <div className="relative w-16 sm:w-28 lg:w-16 xl:w-28 h-1 sm:h-1.5 lg:h-1 xl:h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                    background: progress === 100
                      ? "linear-gradient(90deg,#22c55e,#16a34a)"
                      : "linear-gradient(90deg,#7c3aed,#06b6d4)",
                  }}
                />
              </div>
              <span className="text-[9px] sm:text-[10px] lg:text-[9px] xl:text-[10px] font-semibold w-14 sm:w-20 lg:w-14 xl:w-20 text-right" style={{ color: "#94a3b8" }}>
                {progress === 100 ? "Ready!" : `${progress}% of ${sizeMB.current}MB`}
              </span>
            </div>
          </div>
        )}

        {/* iFrame area */}
        <div
          className="relative w-full"
          style={
            fullscreen
              ? { background: "rgba(8,3,0,1)", flex: 1 }
              : { background: "rgba(8,3,0,1)", aspectRatio }
          }
        >
          {/* Floating exit control — bars are hidden while in fullscreen */}
          {fullscreen && (
            <button
              onClick={toggleFullscreen}
              title="Exit fullscreen"
              className="absolute top-3 right-3 z-20 flex items-center justify-center w-9 h-9 rounded-full cursor-pointer transition-colors"
              style={{ background: "rgba(0,0,0,0.5)", color: "#f1f5f9" }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.75)")}
              onMouseLeave={e => (e.currentTarget.style.background = "rgba(0,0,0,0.5)")}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
              </svg>
            </button>
          )}

          {/* Loading spinner */}
          {!loaded && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10"
              style={{ background: "rgba(8,3,0,1)" }}
            >
              <div
                className="w-12 h-12 rounded-full border-4 animate-spin"
                style={{ borderColor: "rgba(255,255,255,0.08)", borderTopColor: "#f97316" }}
              />
              <p className="text-sm font-medium" style={{ color: "#94a3b8" }}>
                Loading {game.title}...
              </p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10"
              style={{ background: "rgba(8,3,0,1)" }}
            >
              <span className="text-5xl">🚫</span>
              <p className="text-base font-semibold" style={{ color: "#f1f5f9" }}>
                This game cannot be embedded
              </p>
              <p className="text-sm text-center max-w-xs" style={{ color: "#94a3b8" }}>
                The game host does not allow iFrame embedding. Play it directly on the original site.
              </p>
              <a
                href={game.embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 px-6 py-2.5 rounded-full font-semibold text-sm text-white btn-primary"
              >
                Play on Website →
              </a>
            </div>
          )}

          <iframe
            ref={iframeRef}
            src={game.embedUrl}
            title={game.title}
            className="game-iframe"
            allow="autoplay; gamepad"
            onLoad={() => setLoaded(true)}
            onError={() => { setError(true); setLoaded(true); }}
            style={{
              opacity: loaded && !error ? 1 : 0,
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }}
            sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups"
          />
        </div>

        {/* Info bar — bottom section of the block */}
        {!fullscreen && (
        <div
          className="flex items-center gap-2 sm:gap-3 lg:gap-2 xl:gap-3 px-2.5 py-2 sm:px-4 sm:py-3 lg:px-2.5 lg:py-2 xl:px-4 xl:py-3"
          style={{ background: BG, borderTop: BORDER }}
        >
          <div className="relative w-8 h-8 sm:w-11 sm:h-11 lg:w-8 lg:h-8 xl:w-11 xl:h-11 rounded-lg sm:rounded-xl lg:rounded-lg xl:rounded-xl overflow-hidden shrink-0">
            <Image src={game.thumbnail} alt={game.title} fill unoptimized className="object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-extrabold text-xs sm:text-sm lg:text-xs xl:text-sm text-white leading-tight truncate">{game.title}</p>
            <p className="hidden sm:block lg:hidden xl:block text-xs font-medium" style={{ color: "#64748b" }}>by Mythri Games Studio</p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-1.5 xl:gap-3 shrink-0">
            <button title="Like" className="flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer" style={{ color: "#64748b" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#3b82f6")}
              onMouseLeave={e => (e.currentTarget.style.color = "#64748b")}>
              <svg className="w-4 h-4 sm:w-5 sm:h-5 lg:w-4 lg:h-4 xl:w-5 xl:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
              </svg>
              <span className="text-[10px] sm:text-xs lg:text-[10px] xl:text-xs font-bold">{likes}K</span>
            </button>
            <button title="Dislike" className="flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer" style={{ color: "#64748b" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#ef4444")}
              onMouseLeave={e => (e.currentTarget.style.color = "#64748b")}>
              <svg className="w-4 h-4 sm:w-5 sm:h-5 lg:w-4 lg:h-4 xl:w-5 xl:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v2a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
              </svg>
              <span className="text-[10px] sm:text-xs lg:text-[10px] xl:text-xs font-bold">{dislikes}K</span>
            </button>
            <button title="Report" className="hidden sm:block lg:hidden xl:block transition-colors cursor-pointer" style={{ color: "#475569" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#94a3b8")}
              onMouseLeave={e => (e.currentTarget.style.color = "#475569")}>
              <svg className="w-5 h-5 lg:w-4 lg:h-4 xl:w-5 xl:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 2H21l-3 6 3 6h-8.5l-1-2H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
            </button>
            {game._id && <FavoriteButton gameId={game._id} />}
              <button
                onClick={toggleFullscreen}
                title="Fullscreen"
                className="transition-colors cursor-pointer shrink-0"
                style={{ color: "#475569" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#94a3b8")}
                onMouseLeave={e => (e.currentTarget.style.color = "#475569")}
              >
                {fullscreen ? (
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 lg:w-4 lg:h-4 xl:w-5 xl:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 lg:w-4 lg:h-4 xl:w-5 xl:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                  </svg>
                )}
              </button>
          </div>
        </div>
        )}
      </div>

    </div>
  );
}
