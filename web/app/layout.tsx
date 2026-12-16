import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "kinDay Kids — Audio Training & Calm Play",
  description: "Ad-free audio training for 1–2 year olds and calm educational games for kids with built-in parent supervision.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-amber-50/40">{children}</body>
    </html>
  );
}
