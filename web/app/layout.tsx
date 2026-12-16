import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "kinDay తెలుగు Kids — Audio Training & Calm Play",
  description:
    "Ad-free Telugu audio training for 1–2 year old toddlers and calm Telugu games (shapes, memory, counting 1–10) with PIN-locked parent supervision.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="te">
      <body className="antialiased min-h-screen bg-amber-50/40">{children}</body>
    </html>
  );
}
