import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorkerRegister from "@/components/pwa/ServiceWorkerRegister";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#06080d",
};

export const metadata: Metadata = {
  title: {
    default: "NUR Finance — Sovereign Quantitative & Geo-Financial Terminal",
    template: "%s | NUR Finance",
  },
  description:
    "Institutional quantitative terminal, 3D Geo-Financial Globe, multi-lingual macro briefings, and non-custodial cybersecurity defense by NUR Finance.",
  metadataBase: new URL("https://nurfinance.com"),
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "NUR Finance",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "NUR Finance — Sovereign Quantitative & Geo-Financial Terminal",
    description:
      "Browser-native quantitative finance workstation with Monte Carlo analytics, 3D OSINT globe, and 8-market macro briefings.",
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
    <html lang="en" className="h-full antialiased font-sans">
      <body className="min-h-full bg-[#06080d] text-white">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
