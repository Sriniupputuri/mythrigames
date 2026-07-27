import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ExitButton from "@/components/ExitButton";

export const metadata: Metadata = {
  title: "About Us – Mythri Games",
  description: "Learn about Mythri Games' mission to bring free, instant-play browser games to everyone.",
};

const STATS = [
  { value: "Hundreds", label: "of free games" },
  { value: "0", label: "downloads required" },
  { value: "24/7", label: "instant play" },
];

const VALUES = [
  {
    heading: "Play instantly",
    body: "No installs, no sign-up walls, no waiting. Click a game and you're playing in seconds, right in your browser.",
  },
  {
    heading: "Something for everyone",
    body: "Action, puzzle, racing, sports and more — we curate a wide mix of genres so there's always something to jump into.",
  },
  {
    heading: "Support real developers",
    body: "Every game belongs to the studio or creator who built it. We showcase their work and help players discover it.",
  },
  {
    heading: "Built for the web",
    body: "Mythri Games is fast, lightweight, and works across desktop and mobile browsers alike.",
  },
];

export default function AboutPage() {
  return (
    <div className="poki-bg relative flex flex-col min-h-screen">
      <ExitButton />
      <div className="relative z-10 flex flex-col flex-1">
        <main className="flex-1 max-w-screen-lg mx-auto w-full px-4 md:px-10 lg:px-16 xl:px-20 pt-28 pb-16">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-12">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl p-6 text-center"
                style={{
                  background: "rgba(255,255,255,0.88)",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
                }}
              >
                <p className="font-extrabold" style={{ fontSize: "clamp(20px, 4vw, 32px)", color: "#f97316" }}>
                  {stat.value}
                </p>
                <p className="text-xs md:text-sm font-bold mt-1" style={{ color: "rgba(26,9,0,0.7)" }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Story */}
          <div
            className="rounded-2xl p-6 md:p-8 mb-4"
            style={{ background: "rgba(255,255,255,0.88)", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}
          >
            <h2 className="font-extrabold text-lg mb-3" style={{ color: "#1a0900" }}>
              Our story
            </h2>
            <p className="text-sm font-medium leading-relaxed" style={{ color: "rgba(26,9,0,0.75)" }}>
              Mythri Games started with a simple frustration: too many games ask you to download
              something, create an account, or sit through ads before you can even see if you
              like them. We wanted to build the opposite — a place where you can browse, click,
              and play in seconds. Today we host a growing library of browser games across
              action, puzzle, racing, sports and more, all playable instantly from any device.
            </p>
          </div>

          {/* Values */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            {VALUES.map((v) => (
              <div
                key={v.heading}
                className="rounded-2xl p-6"
                style={{ background: "rgba(255,255,255,0.88)", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}
              >
                <p className="font-extrabold text-base mb-2" style={{ color: "#1a0900" }}>
                  {v.heading}
                </p>
                <p className="text-sm font-medium leading-relaxed" style={{ color: "rgba(26,9,0,0.7)" }}>
                  {v.body}
                </p>
              </div>
            ))}
          </div>

          <p className="text-center text-sm font-semibold mt-12" style={{ color: "rgba(26,9,0,0.6)" }}>
            Want to get in touch?{" "}
            <a href="mailto:hello@mythri.games" className="hover:underline" style={{ color: "#f97316" }}>
              hello@mythri.games
            </a>
          </p>
        </main>

        <Footer />
      </div>
    </div>
  );
}
