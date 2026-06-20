import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import { logoutMerchant } from "@/lib/actions/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between p-6 shrink-0">
        <div>
          {/* Logo / Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="font-extrabold text-white text-sm">T</span>
            </div>
            <div>
              <h1 className="font-bold text-white text-sm tracking-tight leading-none">
                {store?.name || "Mi Tienda"}
              </h1>
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                Plan {store?.plan || "FREE"}
              </span>
            </div>
          </div>

          {/* Navegación */}
          <nav className="space-y-1">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors"
            >
              <span>📊</span> Resumen y Pedidos
            </Link>
            <Link
              href="/dashboard/products"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors"
            >
              <span>📦</span> Mis Productos
            </Link>
            <Link
              href="/dashboard/design"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors"
            >
              <span>🎨</span> Personalizar Tema
            </Link>
            <Link
              href="/dashboard/billing"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors"
            >
              <span>💳</span> Suscripción / Pagos
            </Link>
          </nav>
        </div>

        {/* Footer Sidebar */}
        <div className="mt-8 pt-6 border-t border-slate-800/60 flex items-center justify-between gap-4">
          <div className="overflow-hidden min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {session.email}
            </p>
            <a
              href={`/${session.storeSlug}`}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-blue-400 font-bold hover:underline truncate block"
            >
              Ver catálogo público ↗
            </a>
          </div>
          <form action={logoutMerchant}>
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Cerrar Sesión"
            >
              🚪
            </button>
          </form>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
