import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import ExitButton from "@/components/ExitButton";

export const metadata: Metadata = {
  title: "For Developers – Mythri Games",
  description: "Upload, test and publish your HTML5 game on Mythri Games.",
};

const STEPS = [
  {
    heading: "1. Upload your game",
    body: "Create a free developer account, add your game's details and upload a ZIP with index.html at the root. Automated build checks run instantly.",
  },
  {
    heading: "2. Test it in our QA tool",
    body: "Play your build on desktop, tablet and phone sizes. The tool captures JavaScript errors, failed requests, FPS, memory and Playgama Bridge events.",
  },
  {
    heading: "3. Review & go live",
    body: "Confirm the self-check and submit. A moderator reviews it, replies in the built-in chat, and approved games go live under your studio name.",
  },
];

const REQUIREMENTS = [
  "ZIP up to 300 MB with index.html at the root and relative asset paths",
  "All assets bundled in the ZIP: no external servers except a game SDK such as Playgama Bridge",
  "Runs in an iframe in current Chrome, Firefox, Safari and Edge, on desktop and mobile where supported",
  "Pauses and mutes when the tab is hidden; ads only at natural pauses",
  "No third-party ad networks or analytics, no executables, no crypto miners or malicious code",
  "No adult, hateful, gambling or illegal content",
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
            <Link
              href="/developer"
              className="px-10 py-4 rounded-full font-extrabold text-base text-white transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              style={{
                background: "linear-gradient(135deg, #f97316, #ea580c)",
                boxShadow: "0 4px 20px rgba(249,115,22,0.45)",
              }}
            >
              Open the developer portal
            </Link>
            <p className="text-sm font-medium" style={{ color: "rgba(26,9,0,0.6)" }}>
              Questions? Email hello@mythri.games
            </p>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
