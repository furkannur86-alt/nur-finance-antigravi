/**
 * Terminal rotası icin sabit yukseklik layout'u.
 * Pazarlama sayfalari scroll edebilir ama terminal h-screen olmali.
 */
export default function TerminalLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-screen overflow-hidden">{children}</div>;
}
