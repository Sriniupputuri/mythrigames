import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ExitButton from "@/components/ExitButton";

export const metadata: Metadata = {
  title: "For Developers – Mythri Games",
  description: "Submit your HTML5 game to Mythri Games and reach new players.",
};

const STEPS = [
  {
    heading: "1. Submit your game",
    body: "Send us a link to your HTML5 / WebGL game along with a title, description, and cover art at hello@mythri.games.",
  },
  {
    heading: "2. We review it",
    body: "Our team checks that the game loads reliably, works well in an embedded iframe, and fits our content guidelines.",
  },
  {
    heading: "3. It goes live",
    body: "Once approved, your game is listed on Mythri Games with full credit and a link back to your studio or portfolio.",
  },
];

const REQUIREMENTS = [
  "Runs in a standard iframe without requiring fullscreen or native APIs",
  "No malware, crypto-mining, or deceptive ads bundled with the game",
  "Playable on both desktop and mobile browsers where possible",
  "You own the rights to the game or have permission to distribute it",
];

export default function DevelopersPage() {
  return (
    <div className="poki-bg relative flex flex-col min-h-screen">
      <ExitButton />
      <div className="relative z-10 flex flex-col flex-1">
        <main className="flex-1 max-w-screen-lg mx-auto w-full px-4 md:px-10 lg:px-16 xl:px-20 pt-28 pb-16">
          {/* Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
            {STEPS.map((step) => (
              <div
                key={step.heading}
                className="rounded-2xl p-6"
                style={{ background: "rgba(255,255,255,0.88)", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}
              >
                <p className="font-extrabold text-base mb-2" style={{ color: "#1a0900" }}>
                  {step.heading}
                </p>
                <p className="text-sm font-medium leading-relaxed" style={{ color: "rgba(26,9,0,0.7)" }}>
                  {step.body}
                </p>
              </div>
            ))}
          </div>

          {/* Requirements */}
          <div
            className="rounded-2xl p-6 md:p-8 mb-8"
            style={{ background: "rgba(255,255,255,0.88)", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}
          >
            <h2 className="font-extrabold text-lg mb-4" style={{ color: "#1a0900" }}>
              Submission requirements
            </h2>
            <ul className="flex flex-col gap-2.5">
              {REQUIREMENTS.map((req) => (
                <li
                  key={req}
                  className="text-sm font-medium leading-relaxed flex items-start gap-2"
                  style={{ color: "rgba(26,9,0,0.75)" }}
                >
                  <span style={{ color: "#f97316" }}>&#10003;</span>
                  {req}
                </li>
              ))}
            </ul>
          </div>

          {/* CTA */}
          <div className="flex flex-col items-center gap-4 mt-12">
            <p className="text-lg font-bold" style={{ color: "#1a0900" }}>
              Ready to submit your game?
            </p>
            <a
              href="mailto:hello@mythri.games?subject=Game submission"
              className="px-10 py-4 rounded-full font-extrabold text-base text-white transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              style={{
                background: "linear-gradient(135deg, #f97316, #ea580c)",
                boxShadow: "0 4px 20px rgba(249,115,22,0.45)",
              }}
            >
              Contact hello@mythri.games
            </a>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
