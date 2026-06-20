import { getSession } from "@/lib/session";
import { getStore } from "@/lib/repos/stores";
import { listProducts } from "@/lib/repos/products";
import ProductsManager from "@/components/ProductsManager";
import { redirect } from "next/navigation";

export default async function ProductsDashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [store, products] = await Promise.all([
    getStore(session.storeSlug),
    listProducts(session.storeSlug),
  ]);

  if (!store) {
    redirect("/login");
  }

  return (
    <ProductsManager
      initialProducts={products}
      plan={store.plan}
      storeSlug={store.slug}
    />
  );
}
