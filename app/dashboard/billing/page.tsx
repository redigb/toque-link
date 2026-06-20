import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import BillingManager from "@/components/BillingManager";
import { redirect } from "next/navigation";

export default async function BillingDashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const store = await getStore(session.storeSlug);
  if (!store) {
    redirect("/login");
  }

  return (
    <BillingManager
      currentPlan={store.plan}
      storeName={store.name}
      storeSlug={store.slug}
    />
  );
}
