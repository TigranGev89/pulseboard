import type { Metadata } from "next";
import { Manrope, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PulseBoard — AI Engineering Reading Queue",
  description:
    "PulseBoard helps engineers save live links, enrich them with Gemini, and decide what to read next.",
  applicationName: "PulseBoard",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${syne.variable} ${manrope.variable}`}>
      <body className="min-h-screen antialiased">
        <div className="pb-topbar">
          <div className="pb-shell flex items-center justify-between !py-3">
            <a href="/" className="flex items-center gap-2 no-underline">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--pb-ink)]">
                <svg width="16" height="16" viewBox="0 0 64 64" fill="none" aria-hidden>
                  <path
                    d="M10 34h6l4-12 6 24 6-18 4 10h18"
                    stroke="#0f9f8a"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="50" cy="34" r="4" fill="#0f9f8a" />
                </svg>
              </span>
              <span className="pb-display text-sm font-bold text-[var(--pb-ink)]">
                PulseBoard
              </span>
            </a>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--pb-muted)]">
              Reading OS
            </span>
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
