import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import { logoutMerchant } from "@/lib/actions/auth";
import { redirect } from "next/navigation";
import { LogOut, ExternalLink } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import SidebarNav, { SidebarSettingsLink } from "@/components/SidebarNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const store = await getStore(session.storeSlug);

  return (
    <div className="min-h-screen bg-surface text-foreground flex flex-col md:flex-row font-sans antialiased">
      {/* SIDEBAR */}
      <aside className="w-full md:w-72 bg-background border-b md:border-b-0 md:border-r border-border-accent flex flex-col justify-between p-4 md:p-5 shrink-0 md:sticky md:top-0 md:h-screen">
        <div>
          {/* Logo / Header */}
          <div className="group relative mb-6 overflow-hidden rounded-xl border border-border-accent bg-surface/70 p-3 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-md">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-teal/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="relative flex items-center gap-3">
              {/* Isotipo ToqueLink SVG Animado */}
              <div className="relative w-9 h-9 rounded-lg logo-gradient-anim flex items-center justify-center shadow-sm shadow-indigo-500/10 text-white shrink-0">
                <span className="absolute inset-0 rounded-lg bg-white/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <svg className="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </div>
            
              <div className="min-w-0">
                <h1 className="font-extrabold text-primary-text text-sm tracking-tight leading-none truncate">
                  {store?.name || "Mi Tienda"}
                </h1>
                <span className="mt-1 inline-flex items-center gap-1 rounded-md border border-accent-teal/20 bg-accent-teal/10 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-accent-teal leading-none">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-teal" />
                  Plan {store?.plan || "FREE"}
                </span>
              </div>
            
              <div className="ml-auto shrink-0">
                <ThemeToggle />
              </div>
            </div>
          </div>

          {/* Navegación (Client Component para control activo) */}
          <SidebarNav />
        </div>

        {/* Acciones secundarias y perfil */}
        <div className="mt-8 space-y-3">
          <SidebarSettingsLink />

          <div className="rounded-xl border border-border-accent bg-surface/55 p-3 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-teal/10 text-xs font-black text-accent-teal ring-1 ring-accent-teal/20">
                  {session.email.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-black text-primary-text">
                    {session.email}
                  </p>
                  <a
                    href={`/${session.storeSlug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 flex items-center gap-1 truncate text-[10px] font-extrabold text-accent-teal transition-all duration-300 hover:opacity-80"
                  >
                    View public catalog <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              <form action={logoutMerchant}>
                <button
                  type="submit"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-accent bg-background text-secondary-text transition-all duration-300 hover:border-rose-500/30 hover:bg-rose-500/5 hover:text-rose-500 active:scale-95 cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 p-3 md:p-4 lg:p-5 w-full overflow-y-auto">
        <div className="min-h-[calc(100vh-1.5rem)] rounded-xl border border-border-accent bg-background p-5 shadow-xs md:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
