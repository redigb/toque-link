import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import DesignEditor from "@/components/DesignEditor";
import { redirect } from "next/navigation";

export default async function DesignDashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const store = await getStore(session.storeSlug);
  if (!store) {
    redirect("/login");
  }

  return (
    <DesignEditor
      initialTheme={store.theme}
      storeName={store.name}
      storeSlug={store.slug}
      plan={store.plan}
    />
  );
}
