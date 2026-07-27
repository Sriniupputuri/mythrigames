import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ExitButton from "@/components/ExitButton";

export const metadata: Metadata = {
  title: "Terms of Service – Mythri Games",
  description: "The terms and conditions for using Mythri Games.",
};

const SECTIONS = [
  {
    heading: "1. Acceptance of terms",
    body: [
      "By accessing or using Mythri Games (\"we\", \"us\", \"our\"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the site.",
    ],
  },
  {
    heading: "2. Using Mythri Games",
    body: [
      "Mythri Games provides free access to browser-playable games, many of which are embedded from third-party developers. Games are offered \"as is\" for personal, non-commercial entertainment use.",
      "You agree not to misuse the site — including attempting to disrupt service, scrape content at scale, reverse engineer embedded games, or use the platform for any unlawful purpose.",
      "We may add, remove, or modify games and features at any time without notice.",
    ],
  },
  {
    heading: "3. Accounts",
    body: [
      "Creating an account is optional but required for features like saving favorites and profile customization.",
      "You are responsible for maintaining the confidentiality of your login credentials and for all activity under your account.",
      "We reserve the right to suspend or terminate accounts that violate these terms or that we believe pose a risk to the platform or other users.",
    ],
  },
  {
    heading: "4. Third-party games & content",
    body: [
      "Games featured on Mythri Games are the property of their respective owners and developers, as noted in our footer. We do not claim ownership of third-party game content, artwork, or code.",
      "We are not responsible for the content, functionality, or availability of embedded third-party games, and your use of them may be subject to the third party's own terms.",
      "If you believe content on Mythri Games infringes your intellectual property rights, contact us at hello@mythri.games.",
    ],
  },
  {
    heading: "5. Intellectual property",
    body: [
      "The Mythri Games name, logo, and site design are the property of Mythri Games and may not be copied or used without permission.",
      "You may not reproduce, redistribute, or resell any part of the site outside of normal personal use of the platform.",
    ],
  },
  {
    heading: "6. Disclaimers",
    body: [
      "Mythri Games is provided on an \"as is\" and \"as available\" basis without warranties of any kind, whether express or implied, including uninterrupted availability or fitness for a particular purpose.",
      "We do not guarantee that games will be free of bugs, downtime, or errors, since many are hosted or embedded from external providers outside our control.",
    ],
  },
  {
    heading: "7. Limitation of liability",
    body: [
      "To the fullest extent permitted by law, Mythri Games and its team shall not be liable for any indirect, incidental, or consequential damages arising from your use of, or inability to use, the site or any embedded game.",
    ],
  },
  {
    heading: "8. Changes to these terms",
    body: [
      "We may revise these Terms of Service from time to time. Continued use of Mythri Games after changes are posted constitutes your acceptance of the updated terms.",
    ],
  },
  {
    heading: "9. Contact",
    body: [
      "Questions about these terms can be sent to hello@mythri.games.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <div className="poki-bg relative flex flex-col min-h-screen">
      <ExitButton />
      <div className="relative z-10 flex flex-col flex-1">
        <main className="flex-1 max-w-screen-md mx-auto w-full px-4 md:px-10 lg:px-16 xl:px-20 pt-28 pb-16">
          <div className="flex flex-col gap-4">
            {SECTIONS.map((section) => (
              <div
                key={section.heading}
                className="rounded-2xl p-6 md:p-8"
                style={{
                  background: "rgba(255,255,255,0.88)",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
                }}
              >
                <h2 className="font-extrabold text-lg mb-3" style={{ color: "#1a0900" }}>
                  {section.heading}
                </h2>
                <div className="flex flex-col gap-2.5">
                  {section.body.map((p, i) => (
                    <p
                      key={i}
                      className="text-sm font-medium leading-relaxed"
                      style={{ color: "rgba(26,9,0,0.75)" }}
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-sm font-semibold mt-10" style={{ color: "rgba(26,9,0,0.6)" }}>
            Questions about these terms? Reach us at{" "}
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
