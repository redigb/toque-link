import { getStoreWithProducts, incrementVisitCount } from "@/lib/repos/stores";
import CatalogView from "@/components/CatalogView";
import { notFound } from "next/navigation";

interface StorePageProps {
  params: Promise<{
    storeSlug: string;
  }>;
}

export default async function StorePublicCatalogPage({ params }: StorePageProps) {
  const { storeSlug } = await params;

  // 1. Obtener la tienda y todos sus productos en una sola consulta estrella
  const { store, products } = await getStoreWithProducts(storeSlug);

  // 2. Si la tienda no existe, redirigimos a 404
  if (!store) {
    notFound();
  }

  // 3. Incrementar el contador de visitas a la tienda atómicamente
  // Lo hacemos de forma asíncrona pero lo esperamos antes de renderizar para reflejar datos.
  await incrementVisitCount(storeSlug);

  return <CatalogView store={store} products={products} />;
}
