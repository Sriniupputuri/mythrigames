import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ExitButton from "@/components/ExitButton";

export const metadata: Metadata = {
  title: "Careers – Mythri Games",
  description: "Join the Mythri Games team.",
};

export default function CareersPage() {
  return (
    <div className="poki-bg relative flex flex-col min-h-screen">
      <ExitButton />
      <div className="relative z-10 flex flex-col flex-1">
        <main className="flex-1 max-w-screen-md mx-auto w-full px-4 md:px-10 lg:px-16 xl:px-20 pt-28 pb-16 flex flex-col items-center text-center">
          <div
            className="rounded-2xl p-8 w-full"
            style={{ background: "rgba(255,255,255,0.88)", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}
          >
            <p className="text-sm font-bold mb-2" style={{ color: "#f97316" }}>
              Careers
            </p>
            <p className="font-extrabold text-2xl mb-3" style={{ color: "#1a0900" }}>
              Join our team
            </p>
            <p className="text-sm font-medium mb-6" style={{ color: "rgba(26,9,0,0.7)" }}>
              We&apos;re a small team building a big library of free games. There are no open
              positions right now, but we&apos;re always happy to hear from people who love
              games and the web — send us your resume and we&apos;ll keep you in mind for
              future openings.
            </p>
            <a
              href="mailto:hello@mythri.games?subject=Careers at Mythri Games"
              className="text-sm font-bold hover:underline"
              style={{ color: "#f97316" }}
            >
              hello@mythri.games
            </a>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
