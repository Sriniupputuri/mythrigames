import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ExitButton from "@/components/ExitButton";

export const metadata: Metadata = {
  title: "Privacy Policy – Mythri Games",
  description: "How Mythri Games collects, uses, and protects your information.",
};

const SECTIONS = [
  {
    heading: "1. Information we collect",
    body: [
      "Account information: if you create a Mythri Games account, we collect the email address, username, and password (stored in hashed form) you provide.",
      "Usage data: we collect information about the games you play, your favorites, and general interactions with the site to improve recommendations and performance.",
      "Device & log data: like most websites, we automatically collect IP address, browser type, device type, and pages visited via standard server logs and analytics tools.",
      "Cookies: we use cookies and similar technologies to keep you signed in, remember your preferences, and understand how the site is used.",
    ],
  },
  {
    heading: "2. How we use your information",
    body: [
      "To operate and maintain your account, save your progress and favorites, and personalize game recommendations.",
      "To monitor and improve site performance, security, and the overall player experience.",
      "To communicate with you about your account, site updates, or in response to messages sent to hello@mythri.games.",
      "We do not sell your personal information to third parties.",
    ],
  },
  {
    heading: "3. Embedded games & third parties",
    body: [
      "Games on Mythri Games are often loaded from third-party developers via embedded iframes. When you play a game, that game provider may independently collect data (such as gameplay analytics) under its own privacy practices, separate from this policy.",
      "We are not responsible for the privacy practices of third-party game developers or any external sites linked from Mythri Games. We encourage you to review their policies where available.",
      "We may use third-party analytics and advertising providers who use cookies to help us understand site usage and, where applicable, serve relevant ads.",
    ],
  },
  {
    heading: "4. Data retention & security",
    body: [
      "We retain account data for as long as your account remains active, or as needed to provide the service and comply with legal obligations.",
      "We use reasonable technical and organizational measures to protect your information, but no method of transmission or storage is 100% secure.",
      "You may request deletion of your account and associated data at any time by contacting hello@mythri.games.",
    ],
  },
  {
    heading: "5. Children's privacy",
    body: [
      "Mythri Games is intended for a general audience. We do not knowingly collect personal information from children under 13 without appropriate parental consent. If you believe a child has provided us personal information, contact us and we will remove it.",
    ],
  },
  {
    heading: "6. Your choices & rights",
    body: [
      "You can review and update your account details from your profile page at any time.",
      "You can disable cookies in your browser settings, though some features of Mythri Games may not function properly as a result.",
      "Depending on your location, you may have additional rights to access, correct, or delete your personal data under applicable law — reach out to hello@mythri.games to make a request.",
    ],
  },
  {
    heading: "7. Changes to this policy",
    body: [
      "We may update this Privacy Policy from time to time. Material changes will be reflected by an updated date below, and continued use of Mythri Games after changes take effect constitutes acceptance of the revised policy.",
    ],
  },
];

export default function PrivacyPolicyPage() {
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
            Questions about this policy? Reach us at{" "}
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
