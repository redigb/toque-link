import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import { countProducts } from "@/lib/repos/products";
import { listOrders } from "@/lib/repos/orders";
import { updateStatusAction } from "@/lib/actions/orders";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const store = await getStore(session.storeSlug);
  if (!store) {
    redirect("/login");
  }

  const [productCount, orders] = await Promise.all([
    countProducts(session.storeSlug),
    listOrders(session.storeSlug),
  ]);

  const newOrdersCount = orders.filter((o) => o.status === "NEW").length;

  return (
    <div className="space-y-8 select-none">
      {/* Saludo y Enlace rápido */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Hola, {store.name} 👋
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Aquí tienes un resumen del rendimiento de tu tienda.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`/${store.slug}`}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 border border-slate-800 text-white hover:bg-slate-800 transition-all flex items-center gap-2"
          >
            Ver Mi Catálogo <span>↗</span>
          </a>
        </div>
      </div>

      {/* Banner de Suscripción si es FREE */}
      {store.plan === "FREE" && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-violet-600/15 border border-blue-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
          <div>
            <h4 className="text-lg font-bold text-white flex items-center gap-2">
              ✨ Potencia tu tienda con el Plan Pro
            </h4>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Actualmente estás en el plan gratis. Sube al plan Pro para habilitar productos ilimitados, personalización completa y métricas detalladas de visitas.
            </p>
          </div>
          <Link
            href="/dashboard/billing"
            className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/10 text-center transition-all whitespace-nowrap"
          >
            Obtener Pro
          </Link>
        </div>
      )}

      {/* TARJETAS DE MÉTRICAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Visitas */}
        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Visitas Totales
            </span>
            <span className="text-xl">👁️</span>
          </div>
          <p className="text-3xl font-extrabold text-white">
            {store.visitCount.toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-500 font-medium block mt-1">
            Actualizado atómicamente en vivo
          </span>
        </div>

        {/* Productos */}
        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Productos Activos
            </span>
            <span className="text-xl">📦</span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-white">{productCount}</p>
            {store.plan === "FREE" && (
              <span className="text-xs text-slate-500 font-medium">/ 15 máx</span>
            )}
          </div>
          <span className="text-[10px] text-slate-500 font-medium block mt-1">
            Gestiona tu inventario digital
          </span>
        </div>

        {/* Pedidos Nuevos */}
        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Pedidos Nuevos
            </span>
            <span className="text-xl">🔔</span>
          </div>
          <p className="text-3xl font-extrabold text-white">{newOrdersCount}</p>
          <span className="text-[10px] text-slate-500 font-medium block mt-1">
            Por confirmar vía WhatsApp
          </span>
        </div>

        {/* Plan de Suscripción */}
        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Tu Membresía
            </span>
            <span className="text-xl">💎</span>
          </div>
          <p className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            Plan {store.plan}
          </p>
          <span className="text-[10px] text-slate-500 font-medium block mt-1">
            Suscripción mensual recurrente
          </span>
        </div>
      </div>

      {/* PEDIDOS RECIENTES */}
      <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-6">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">
            Pedidos Recibidos
          </h3>
          <p className="text-slate-500 text-xs mt-0.5">
            Registro de clientes que armaron un carrito y te contactaron.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-xl">
            <span className="text-4xl">🛒</span>
            <h4 className="text-white font-bold mt-4">Aún no hay pedidos</h4>
            <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
              Comparte el enlace de tu catálogo para empezar a recibir pedidos directo de tus clientes.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs text-slate-500 uppercase tracking-wider border-b border-slate-800/60">
                <tr>
                  <th className="py-3 px-4">Pedido ID</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-4 px-4 font-mono text-xs text-slate-400">
                      #{order.id.substring(0, 8)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-white">{order.buyerName}</div>
                      <div className="text-xs text-slate-500">{order.buyerPhone}</div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-white">
                      S/ {order.total.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      {order.status === "NEW" && (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 border border-blue-500/20 text-blue-400 uppercase">
                          Nuevo
                        </span>
                      )}
                      {order.status === "SEEN" && (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400 uppercase">
                          Visto
                        </span>
                      )}
                      {order.status === "DONE" && (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase">
                          Completado
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString("es-PE", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {order.status !== "SEEN" && order.status !== "DONE" && (
                          <form
                            action={async () => {
                              "use server";
                              await updateStatusAction(order.id, "SEEN");
                            }}
                          >
                            <button
                              type="submit"
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                            >
                              Marcar Visto
                            </button>
                          </form>
                        )}
                        {order.status !== "DONE" && (
                          <form
                            action={async () => {
                              "use server";
                              await updateStatusAction(order.id, "DONE");
                            }}
                          >
                            <button
                              type="submit"
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                            >
                              ✓ Completar
                            </button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
