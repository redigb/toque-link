import { getSession } from "@/lib/session";
import { getStore, listStoresByOwner } from "@/lib/repos/stores";
import SettingsTabs from "@/components/SettingsTabs";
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

  // Fetch all stores associated with this owner for the Multi-Store console
  const allStores = await listStoresByOwner(session.email);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
          Configuration
        </p>
        <h2 className="mt-2 text-4xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-5xl">
          Account Settings
        </h2>
        <p className="text-secondary-text text-base font-semibold mt-2">
          Review your plan, payments, general settings and manage multiple catalogs in parallel.
        </p>
      </div>

      <SettingsTabs
        store={store}
        allStores={allStores}
      />
    </div>
  );
}
