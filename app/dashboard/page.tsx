import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import { countProducts } from "@/lib/repos/products";
import { listOrders } from "@/lib/repos/orders";
import { updateStatusAction } from "@/lib/actions/orders";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Eye, Package, Bell, Award, ArrowUpRight, Check, ShoppingCart } from "lucide-react";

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

  const pendingWhatsappRequests = orders.filter((o) => o.status === "NEW").length;
  const totalWhatsappRequests = orders.length;
  const requestConversionRate =
    store.visitCount > 0
      ? Math.round((totalWhatsappRequests / store.visitCount) * 100)
      : 0;

  return (
    <div className="space-y-8 select-none antialiased">
      {/* Greeting & Quick Link */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-border-accent pb-5">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-accent-teal">
            CONTROL PANEL
          </p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-primary-text sm:text-4xl">
            Hello, {store.name}
          </h2>
          <p className="text-secondary-text text-sm font-semibold mt-1">
            Review products, orders and your catalog status all in one place.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`/${store.slug}`}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-xl text-sm font-extrabold bg-primary-text text-background hover:bg-primary-text/90 transition-all duration-300 flex items-center gap-2 shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            View My Catalog <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Subscription Banner for FREE plan */}
      {store.plan === "FREE" && (
        <div className="p-6 md:p-8 rounded-xl mesh-gradient text-white flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden shadow-xl border border-white/5 transition-all hover:border-white/10 group">
          {/* Holographic light */}
          <div className="absolute -right-10 -top-10 w-44 h-44 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-700" />
          <div className="relative z-10 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-gradient-to-r from-indigo-500 to-pink-500 text-white tracking-widest border border-white/10 shadow-sm animate-pulse-green">
                RECOMMENDED
              </span>
              <h4 className="text-lg font-extrabold tracking-tight">
                Power up your store with the Pro Plan
              </h4>
            </div>
            <p className="text-slate-350 text-sm font-semibold max-w-2xl leading-relaxed">
              Upload unlimited products, customize your brand's advanced visual design and manage orders directly through preferred channels as your business scales.
            </p>
          </div>
          <Link
            href="/dashboard/billing"
            className="relative z-10 px-6 py-3 rounded-xl text-sm font-bold bg-white text-slate-950 hover:bg-slate-50 transition-all duration-300 text-center whitespace-nowrap shadow-lg shadow-white/5 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            Get Pro
          </Link>
        </div>
      )}

      {/* METRIC CARDS - Premium Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Visits */}
        <div className="glow-card p-5 rounded-xl bg-surface border border-border-accent shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-secondary-text text-[10px] font-extrabold uppercase tracking-wider">
                Total Visits
              </span>
              <div className="w-8 h-8 rounded-lg bg-accent-teal/10 flex items-center justify-center border border-accent-teal/10 text-accent-teal shrink-0">
                <Eye className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-extrabold tracking-tight text-primary-text">
              {store.visitCount.toLocaleString()}
            </p>
          </div>
          <div>
            {/* Minimal Sparkline */}
            <div className="mt-4 h-6 w-full opacity-80">
              <svg className="w-full h-full text-accent-teal/40 overflow-visible" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0,8 Q15,2 30,6 T60,1 T90,4 L100,1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M0,8 Q15,2 30,6 T60,1 T90,4 L100,1 L100,10 L0,10 Z" fill="currentColor" opacity="0.04" />
              </svg>
            </div>
            <span className="text-[10px] text-secondary-text font-bold block mt-2">
              Cumulative catalog visits
            </span>
          </div>
        </div>

        {/* Products */}
        <div className="glow-card p-5 rounded-xl bg-surface border border-border-accent shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-secondary-text text-[10px] font-extrabold uppercase tracking-wider">
                Active Products
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/10 text-indigo-500 shrink-0">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <p className="text-3xl font-extrabold tracking-tight text-primary-text">{productCount}</p>
              {store.plan === "FREE" && (
                <span className="text-[10px] text-secondary-text font-extrabold">/ 15 max</span>
              )}
            </div>
          </div>
          <div>
            {/* Capacity progress bar */}
            {store.plan === "FREE" && (
              <div className="mt-4 space-y-1">
                <div className="flex justify-between text-[9px] text-secondary-text font-bold">
                  <span>Capacity used</span>
                  <span>{Math.round((productCount / 15) * 100)}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200/50 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-accent-teal to-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((productCount / 15) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
            <span className="text-[10px] text-secondary-text font-bold block mt-2">
              Manage your digital inventory
            </span>
          </div>
        </div>

        {/* WhatsApp Requests */}
        <div className="glow-card p-5 rounded-xl bg-surface border border-border-accent shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-secondary-text text-[10px] font-extrabold uppercase tracking-wider">
                WhatsApp Requests
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/10 text-amber-500 shrink-0 relative">
                <Bell className="w-4 h-4" />
                {pendingWhatsappRequests > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500 border border-surface animate-ping" />
                )}
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-extrabold tracking-tight text-primary-text">
                {pendingWhatsappRequests}
              </p>
              <span className="text-[10px] font-extrabold text-secondary-text">
                / {totalWhatsappRequests} total
              </span>
            </div>
          </div>
          <div>
            <div className="mt-4 space-y-1">
              <div className="flex justify-between text-[9px] text-secondary-text font-bold">
                <span>Visits to requests</span>
                <span>{requestConversionRate}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-200/50 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(requestConversionRate, 100)}%` }}
                />
              </div>
            </div>
            <span className="text-[10px] text-secondary-text font-bold block mt-2">
              Pending review, not confirmed sales
            </span>
          </div>
        </div>

        {/* Subscription Plan */}
        <div className="glow-card p-5 rounded-xl bg-surface border border-border-accent shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-secondary-text text-[10px] font-extrabold uppercase tracking-wider">
                Your Membership
              </span>
              <div className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center border border-pink-500/10 text-pink-500 shrink-0">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-extrabold tracking-tight text-primary-text">
              {store.plan} Plan
            </p>
          </div>
          <div>
            {/* Premium Badge */}
            <div className="mt-4 flex items-center justify-between text-[10px] border border-pink-500/15 bg-pink-500/5 px-2.5 py-1.5 rounded-lg text-pink-500 font-extrabold leading-none">
              <span>{store.plan === "FREE" ? "Free Basic" : "Pro Unlimited"}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
            </div>
            <span className="text-[10px] text-secondary-text font-bold block mt-2">
              Current catalog status
            </span>
          </div>
        </div>
      </div>

      {/* RECENT ORDERS */}
      <div className="p-6 rounded-xl bg-surface border border-border-accent space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-primary-text tracking-tight">
              Received Requests
            </h3>
            <p className="text-secondary-text text-sm font-semibold mt-0.5">
              Customers who built a cart and opened WhatsApp to contact you.
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-14 border border-border-accent rounded-xl bg-background/35 dot-grid flex flex-col items-center justify-center relative overflow-hidden">
            {/* Animated Floating Cart SVG */}
            <div className="w-14 h-14 bg-surface border border-border-accent rounded-xl flex items-center justify-center shadow-xs animate-float text-accent-teal mb-4 relative z-10">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <h4 className="text-primary-text font-extrabold text-base tracking-tight relative z-10">No requests yet</h4>
            <p className="text-secondary-text text-sm font-semibold mt-1 max-w-sm mx-auto relative z-10 leading-relaxed">
              When a customer places an order and opens WhatsApp, it will appear here for you to review.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-secondary-text">
              <thead className="text-[10px] text-secondary-text uppercase tracking-widest border-b border-border-accent">
                <tr>
                  <th className="py-3.5 px-4 font-extrabold">Request ID</th>
                  <th className="py-3.5 px-4 font-extrabold">Customer</th>
                  <th className="py-3.5 px-4 font-extrabold">Amount</th>
                  <th className="py-3.5 px-4 font-extrabold">Status</th>
                  <th className="py-3.5 px-4 font-extrabold">Date</th>
                  <th className="py-3.5 px-4 font-extrabold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-accent/60">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-background/45 transition-colors group">
                    <td className="py-4 px-4 font-mono text-xs text-secondary-text">
                      #{order.id.substring(0, 8)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-extrabold text-primary-text transition-colors group-hover:text-accent-teal">{order.buyerName}</div>
                      <div className="text-xs text-secondary-text font-medium mt-0.5">{order.buyerPhone}</div>
                    </td>
                    <td className="py-4 px-4 font-extrabold text-primary-text">
                      S/ {order.total.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      {order.status === "NEW" && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold bg-blue-500/10 border border-blue-500/20 text-blue-500 uppercase tracking-wider leading-none">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                          Pending
                        </span>
                      )}
                      {order.status === "SEEN" && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold bg-amber-500/10 border border-amber-500/20 text-amber-500 uppercase tracking-wider leading-none">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Reviewed
                        </span>
                      )}
                      {order.status === "DONE" && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 uppercase tracking-wider leading-none">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Closed
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-secondary-text font-medium">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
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
                              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-background border border-border-accent text-primary-text hover:bg-surface transition-all duration-300 cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
                            >
                              Mark Reviewed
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
                              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-555 text-white transition-all duration-300 cursor-pointer shadow-2xs hover:scale-105 active:scale-95 flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Close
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
