import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const jbMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Safarchii — the AI travel agent that plans with live flights and stays",
  description:
    "Tell Safarchii '3-day Paris weekend from London for 2'. Live flights from Skyscanner, real stays from Booking.com, a day-by-day plan built around them — and a clean handoff to the provider when you're ready to book.",
};

export const viewport: Viewport = {
  themeColor: "#f5eee1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${jbMono.variable}`}>
      <head>
        <link
          rel="icon"
          href="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='28' fill='%23c94277'/><text x='50%25' y='55%25' text-anchor='middle' fill='%23fef3c7' font-family='Georgia' font-size='34' font-style='italic'>s</text></svg>"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
