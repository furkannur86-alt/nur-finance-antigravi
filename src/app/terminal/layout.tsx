import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NUR Finance Sovereign Terminal OS",
  description:
    "Institutional 3D Geo-Financial Terminal, Canvas2D Charting, Bayesian Regimes, SEC XBRL Forensics & OPS Paper Sandbox.",
};

export default function TerminalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col">
      {children}
    </div>
  );
}
