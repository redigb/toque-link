import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import LandingMotion from "@/components/LandingMotion";
import EditorialHero from "@/components/EditorialHero";
import LandingEditorialSections from "@/components/LandingEditorialSections";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background font-sans text-foreground selection:bg-accent-teal/30 selection:text-accent-teal">
      <LandingMotion />

      <header className="fixed left-1/2 top-4 z-50 w-[92%] max-w-4xl -translate-x-1/2 rounded-full border border-white/10 bg-slate-950/40 text-white shadow-2xl shadow-slate-950/10 backdrop-blur-xl transition-colors duration-300">
        <div className="flex h-14 items-center justify-between px-3 pl-5 sm:px-4 sm:pl-6">
          <Link href="/" className="group flex items-center gap-4">
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/10">
              <div className="absolute inset-1 rounded-full border border-accent-teal/40 transition-transform duration-500 group-hover:scale-75" />
              <span className="relative text-sm font-black tracking-[-0.08em] text-white">TL</span>
            </div>
            <span className="hidden text-base font-black tracking-[-0.04em] text-white sm:inline">ToqueLink</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-white/70 md:flex">
            <a href="#essence" className="transition-colors hover:text-white">Esencia</a>
            <a href="#features" className="transition-colors hover:text-white">Sistema</a>
            <Link href="/pricing" className="transition-colors hover:text-white">Precios</Link>
          </nav>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login" className="hidden text-sm font-semibold text-white/70 transition-colors hover:text-white sm:inline-flex">
              Iniciar Sesion
            </Link>
            <Link href="/login?tab=register" className="inline-flex rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-slate-950 transition-opacity hover:opacity-90 active:scale-[0.98]">
              Diseñar Link
            </Link>
          </div>
        </div>
      </header>

      <EditorialHero />
      <LandingEditorialSections />
    </div>
  );
}
