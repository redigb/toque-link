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
    <div className="space-y-7 select-none">
      {/* Saludo y Enlace rápido */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
            Panel de control
          </p>
          <h2 className="mt-2 text-4xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-5xl">
            Hola, {store.name}
          </h2>
          <p className="text-secondary-text text-base font-semibold mt-2">
            Revisa productos, pedidos y el estado de tu catalogo desde un solo lugar.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`/${store.slug}`}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 rounded-full text-sm font-black bg-primary-text text-background hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-slate-950/10"
          >
            Ver Mi Catálogo <span>↗</span>
          </a>
        </div>
      </div>

      {/* Banner de Suscripción si es FREE */}
      {store.plan === "FREE" && (
        <div className="p-6 rounded-[2rem] bg-primary-text text-background flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden shadow-2xl shadow-slate-950/10">
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-accent-teal/30 rounded-full blur-2xl pointer-events-none" />
          <div>
            <h4 className="text-xl font-black tracking-[-0.04em] flex items-center gap-2">
              Potencia tu tienda con el Plan Pro
            </h4>
            <p className="text-background/65 text-sm font-semibold mt-2 max-w-2xl">
              Publica mas productos, mejora la presentacion y ordena mejor los pedidos cuando tu catalogo empiece a crecer.
            </p>
          </div>
          <Link
            href="/dashboard/billing"
            className="px-5 py-3 rounded-full text-sm font-black bg-background text-primary-text hover:opacity-90 text-center transition-all whitespace-nowrap"
          >
            Obtener Pro
          </Link>
        </div>
      )}

      {/* TARJETAS DE MÉTRICAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Visitas */}
        <div className="p-6 rounded-[1.75rem] bg-surface/70 border border-border-accent shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-secondary-text text-xs font-black uppercase tracking-[0.14em]">
              Visitas Totales
            </span>
            <span className="text-xl">👁️</span>
          </div>
          <p className="text-4xl font-black tracking-[-0.05em] text-primary-text">
            {store.visitCount.toLocaleString()}
          </p>
          <span className="text-xs text-secondary-text font-semibold block mt-2">
            Visitas acumuladas del catalogo
          </span>
        </div>

        {/* Productos */}
        <div className="p-6 rounded-[1.75rem] bg-surface/70 border border-border-accent shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-secondary-text text-xs font-black uppercase tracking-[0.14em]">
              Productos Activos
            </span>
            <span className="text-xl">📦</span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black tracking-[-0.05em] text-primary-text">{productCount}</p>
            {store.plan === "FREE" && (
              <span className="text-xs text-secondary-text font-bold">/ 15 máx</span>
            )}
          </div>
          <span className="text-xs text-secondary-text font-semibold block mt-2">
            Gestiona tu inventario digital
          </span>
        </div>

        {/* Pedidos Nuevos */}
        <div className="p-6 rounded-[1.75rem] bg-surface/70 border border-border-accent shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-secondary-text text-xs font-black uppercase tracking-[0.14em]">
              Pedidos Nuevos
            </span>
            <span className="text-xl">🔔</span>
          </div>
          <p className="text-4xl font-black tracking-[-0.05em] text-primary-text">{newOrdersCount}</p>
          <span className="text-xs text-secondary-text font-semibold block mt-2">
            Por confirmar vía WhatsApp
          </span>
        </div>

        {/* Plan de Suscripción */}
        <div className="p-6 rounded-[1.75rem] bg-surface/70 border border-border-accent shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-secondary-text text-xs font-black uppercase tracking-[0.14em]">
              Tu Membresía
            </span>
            <span className="text-xl">💎</span>
          </div>
          <p className="text-4xl font-black tracking-[-0.05em] text-primary-text">
            Plan {store.plan}
          </p>
          <span className="text-xs text-secondary-text font-semibold block mt-2">
            Estado actual de tu catalogo
          </span>
        </div>
      </div>

      {/* PEDIDOS RECIENTES */}
      <div className="p-6 rounded-[2rem] bg-surface/70 border border-border-accent space-y-6 shadow-sm">
        <div>
          <h3 className="text-2xl font-black text-primary-text tracking-[-0.04em]">
            Pedidos Recibidos
          </h3>
          <p className="text-secondary-text text-sm font-semibold mt-1">
            Registro de clientes que armaron un carrito y te contactaron.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-border-accent rounded-[1.5rem] bg-background/50">
            <span className="text-4xl">🛒</span>
            <h4 className="text-primary-text font-black mt-4">Aún no hay pedidos</h4>
            <p className="text-secondary-text text-sm font-semibold mt-1 max-w-sm mx-auto">
              Comparte el enlace de tu catálogo para empezar a recibir pedidos directo de tus clientes.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-secondary-text">
              <thead className="text-xs text-secondary-text uppercase tracking-[0.14em] border-b border-border-accent">
                <tr>
                  <th className="py-3 px-4">Pedido ID</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-accent">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-background/60 transition-colors">
                    <td className="py-4 px-4 font-mono text-xs text-secondary-text">
                      #{order.id.substring(0, 8)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-black text-primary-text">{order.buyerName}</div>
                      <div className="text-xs text-secondary-text">{order.buyerPhone}</div>
                    </td>
                    <td className="py-4 px-4 font-black text-primary-text">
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
                    <td className="py-4 px-4 text-xs text-secondary-text">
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
                              className="px-3 py-1.5 rounded-full text-xs font-black bg-background border border-border-accent text-primary-text hover:bg-surface transition-colors cursor-pointer"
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
