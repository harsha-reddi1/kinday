import type { Metadata, Viewport } from "next";
import { Nunito, Noto_Sans_Telugu } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["500", "700", "800"],
  variable: "--font-telugu",
  display: "swap",
});

export const metadata: Metadata = {
  title: "kinDay తెలుగు Kids — Audio Training & Calm Play",
  description:
    "Ad-free Telugu audio training for 1–2 year old toddlers and calm Telugu games with PIN-locked parent supervision.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "kinDay తెలుగు",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFBF2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="te" className={`${nunito.variable} ${notoTelugu.variable}`}>
      <body className="antialiased min-h-screen bg-[#FFFBF2] text-stone-900 font-sans">
        {children}
      </body>
    </html>
  );
}
