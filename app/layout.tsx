import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pathu.Ai | 24/7 AI Voice Receptionist & Google Review Bot",
  description: "Get 5x more Google reviews in 30 seconds, auto-rebook past clients every 6–12 months, and never miss a $1,500 service call. Built for plumbing, HVAC, and electrical contractors.",
  keywords: "missed call answering service, AI receptionist for HVAC, plumbing answering service, automated contractor booking",
  metadataBase: new URL("https://pathuai.site"),
  openGraph: {
    title: "Pathu.Ai — 5x Your Google Reviews & Never Miss a $1,500 Call",
    description: "Automated 30-second Google review requests, 6–12 month client rebooking texts, and a 24/7 live AI voice receptionist for home service contractors.",
    url: "https://pathuai.site",
    siteName: "Pathu.Ai",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pathu.Ai | AI Review Promoter & 24/7 Voice Receptionist",
    description: "Outrank local competitors on Google Maps and capture every after-hours emergency call automatically.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0B1120] text-slate-200">
        {children}
      </body>
    </html>
  );
}