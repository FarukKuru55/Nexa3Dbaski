import GridBackground from "./GridBackground";

export default function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background font-sans relative">
      <GridBackground />
      <main className="relative z-10 pt-20">{children}</main>
    </div>
  );
}