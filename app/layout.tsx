import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "CareerPulse AI — tailor your resume, simulate the interview",
  description: "Paste your resume and a job description. Get an instant match score, an optimized CV, or a tailored interview set.",
};

// Ensures correct scaling on phones and prevents zoom-lock on inputs.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0E17",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-dvh font-sans antialiased selection:bg-fire/30">{children}</body>
    </html>
  );
}
