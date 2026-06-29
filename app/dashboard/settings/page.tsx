import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import BillingManager from "@/components/BillingManager";
import { redirect } from "next/navigation";

export default async function SettingsDashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const store = await getStore(session.storeSlug);
  if (!store) {
    redirect("/login");
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
          Configuracion
        </p>
        <h2 className="mt-2 text-4xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-5xl">
          Ajustes de tu cuenta
        </h2>
        <p className="text-secondary-text text-base font-semibold mt-2">
          Revisa tu plan, pagos y configuraciones generales de ToqueLink.
        </p>
      </div>

      <BillingManager
        currentPlan={store.plan}
        storeName={store.name}
        storeSlug={store.slug}
        compactHeader
      />
    </div>
  );
}
