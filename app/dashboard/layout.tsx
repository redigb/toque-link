import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import { logoutMerchant } from "@/lib/actions/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, Package, Palette, Settings, LogOut, ExternalLink } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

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
    <div className="min-h-screen bg-surface text-foreground flex flex-col md:flex-row font-sans">
      {/* SIDEBAR */}
      <aside className="w-full md:w-72 bg-background border-b md:border-b-0 md:border-r border-border-accent flex flex-col justify-between p-5 md:p-6 shrink-0 md:sticky md:top-0 md:h-screen">
        <div>
          {/* Logo / Header */}
          <div className="flex items-center gap-3 mb-7 rounded-[1.5rem] border border-border-accent bg-surface/70 p-3">
            <div className="w-10 h-10 rounded-full bg-primary-text flex items-center justify-center shadow-lg shadow-slate-950/10">
              <span className="font-black text-background text-sm tracking-[-0.04em]">TL</span>
            </div>
            <div className="min-w-0">
              <h1 className="font-black text-primary-text text-sm tracking-[-0.03em] leading-none truncate">
                {store?.name || "Mi Tienda"}
              </h1>
              <span className="text-[10px] text-secondary-text font-black uppercase tracking-[0.14em]">
                Plan {store?.plan || "FREE"}
              </span>
            </div>
            <div className="ml-auto shrink-0">
              <ThemeToggle />
            </div>
          </div>

          {/* Navegación */}
          <nav className="space-y-1">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-full text-sm font-black text-secondary-text hover:text-primary-text hover:bg-surface transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-accent-teal shrink-0" /> Dashboard
            </Link>
            <Link
              href="/dashboard/products"
              className="flex items-center gap-3 px-4 py-3 rounded-full text-sm font-black text-secondary-text hover:text-primary-text hover:bg-surface transition-colors"
            >
              <Package className="w-4 h-4 text-accent-teal shrink-0" /> Productos
            </Link>
            <Link
              href="/dashboard/design"
              className="flex items-center gap-3 px-4 py-3 rounded-full text-sm font-black text-secondary-text hover:text-primary-text hover:bg-surface transition-colors"
            >
              <Palette className="w-4 h-4 text-accent-teal shrink-0" /> Diseño
            </Link>
            <Link
              href="/dashboard/settings"
              className="flex items-center gap-3 px-4 py-3 rounded-full text-sm font-black text-secondary-text hover:text-primary-text hover:bg-surface transition-colors"
            >
              <Settings className="w-4 h-4 text-accent-teal shrink-0" /> Configuración
            </Link>
          </nav>
        </div>

        {/* Footer Sidebar */}
        <div className="mt-8 pt-6 border-t border-border-accent flex items-center justify-between gap-4">
          <div className="overflow-hidden min-w-0">
            <p className="text-xs font-bold text-primary-text truncate">
              {session.email}
            </p>
            <a
              href={`/${session.storeSlug}`}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-accent-teal font-black hover:underline truncate flex items-center gap-1 mt-0.5"
            >
              Ver catálogo público <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
          <form action={logoutMerchant}>
            <button
              type="submit"
              className="p-2.5 rounded-full bg-background border border-border-accent text-secondary-text hover:text-rose-500 hover:bg-surface transition-colors cursor-pointer flex items-center justify-center"
              title="Cerrar Sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 p-3 md:p-5 lg:p-6 w-full overflow-y-auto">
        <div className="min-h-[calc(100vh-1.5rem)] rounded-[2rem] border border-border-accent bg-background p-5 shadow-sm md:p-7 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
