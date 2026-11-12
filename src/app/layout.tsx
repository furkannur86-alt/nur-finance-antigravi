import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegister from "@/components/pwa/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "NUR Finance — Sovereign Quantitative & Geo-Financial Terminal",
    template: "%s | NUR Finance",
  },
  description:
    "Institutional quantitative terminal, 3D Geo-Financial Globe, multi-lingual macro briefings, and non-custodial cybersecurity defense by NUR Finance.",
  metadataBase: new URL("https://nurfinans.com"),
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "NUR Finance — Sovereign Quantitative & Geo-Financial Terminal",
    description:
      "Browser-native quantitative finance workstation with live public feeds, Monte Carlo backtesting, 3D OSINT globe, and 8-market macro briefings.",
    type: "website",
    siteName: "NUR Finance",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "NUR Finance — Sovereign Quantitative Terminal",
    description:
      "Quantitative finance terminal, 3D Geo-Financial intelligence, and multi-market macro briefings.",
  },
  keywords: [
    "quantitative finance",
    "trading terminal",
    "geo-financial intelligence",
    "market analysis",
    "backtesting",
    "NUR Finance",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#06080d] text-white">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
