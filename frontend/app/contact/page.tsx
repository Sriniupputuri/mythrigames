"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import Footer from "@/components/Footer";

const CARDS = [
  {
    heading: "Need help quick?",
    label: "Check out our FAQ",
    href: "#faq",
  },
  {
    heading: "Get in the game.",
    label: "Explore Mythri Games for Developers",
    href: "#developers",
  },
  {
    heading: "Level up.",
    label: "Join our team",
    href: "#careers",
  },
  {
    heading: "Spread the word.",
    label: "Reach our press team",
    href: "#press",
  },
];

const SOCIALS = [
  {
    label: "TikTok",
    href: "#",
    path: "M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.5a8.27 8.27 0 004.83 1.56V6.62a4.85 4.85 0 01-1.06.07z",
  },
  {
    label: "Instagram",
    href: "#",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
  },
  {
    label: "YouTube",
    href: "#",
    path: "M23 7s-.3-1.9-1.2-2.7c-1.1-1.2-2.4-1.2-3-1.3C16.4 3 12 3 12 3s-4.4 0-6.8.1c-.6 0-1.9.1-3 1.3C1.3 5.1 1 7 1 7S.7 9.1.7 11.2v2c0 2.1.3 4.2.3 4.2s.3 1.9 1.2 2.7c1.1 1.2 2.6 1.1 3.3 1.2C7.2 21.4 12 21.4 12 21.4s4.4 0 6.8-.2c.6-.1 1.9-.1 3-1.3.9-.8 1.2-2.7 1.2-2.7s.3-2.1.3-4.2v-2C23.3 9.1 23 7 23 7zM9.7 15.5V8.4l6.6 3.6-6.6 3.5z",
  },
];

function ExternalIcon() {
  return (
    <svg
      width="14" height="14"
      viewBox="0 0 24 24" fill="none" stroke="currentColor"
      className="inline-block mb-0.5 mr-1 shrink-0"
      strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export default function ContactPage() {
  const router = useRouter();

  const playRandom = async () => {
    try {
      const games = await api.getGames();
      if (games.length > 0) {
        const pick = games[Math.floor(Math.random() * games.length)];
        router.push(`/games/${pick.slug}`);
      }
    } catch {
      // no games available — stay on the page
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen">

      {/* ── Top bar ── */}
      <header className="relative z-10 flex items-center justify-between px-4 md:px-10 lg:px-16 xl:px-20 py-5">
        {/* spacer — wide enough to clear the fixed 96px logo card */}
        <div className="w-28" />

        {/* Follow us + social icons */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold hidden sm:block" style={{ color: "#1a0900" }}>
            Follow us
          </span>
          {SOCIALS.map(({ label, href, path }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-opacity hover:opacity-70"
              style={{ background: "#1a0900" }}
            >
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d={path} />
              </svg>
            </a>
          ))}
        </div>
      </header>

      {/* ── Hero ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center py-16 px-4 md:px-10 lg:px-16 xl:px-20">
        <div className="w-full max-w-screen-xl mx-auto flex flex-col items-center text-center gap-4">
        <p className="text-base font-bold" style={{ color: "#1a0900" }}>
          We&apos;d love to hear from you
        </p>

        <a
          href="mailto:hello@mythri.games"
          className="font-extrabold leading-none tracking-tight hover:opacity-80 transition-opacity"
          style={{
            fontSize: "clamp(36px, 7vw, 96px)",
            color: "#1a0900",
          }}
        >
          hello@mythri.games
        </a>

        {/* ── 4 cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12 w-full text-left">
          {CARDS.map((card) => (
            <div
              key={card.heading}
              className="rounded-2xl p-6 flex flex-col gap-3"
              style={{
                background: "rgba(255,255,255,0.88)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
              }}
            >
              <p className="font-extrabold text-base" style={{ color: "#1a0900" }}>
                {card.heading}
              </p>
              <a
                href={card.href}
                className="text-sm font-bold flex items-center hover:underline"
                style={{ color: "#f97316" }}
              >
                <ExternalIcon />
                {card.label}
              </a>
            </div>
          ))}
        </div>

        {/* ── CTA ── */}
        <div className="mt-20 flex flex-col items-center gap-6">
          <p className="text-lg font-bold" style={{ color: "#1a0900" }}>
            Ready for the next round?
          </p>
          <button
            onClick={playRandom}
            className="px-10 py-4 rounded-full font-extrabold text-base text-white transition-all duration-200 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              boxShadow: "0 4px 20px rgba(249,115,22,0.45)",
            }}
          >
            Play a surprise game
          </button>
        </div>

        </div>{/* end max-w container */}
      </main>

      <Footer />
    </div>
  );
}
