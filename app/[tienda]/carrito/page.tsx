import { getStore } from "@/lib/repos/stores";
import { notFound } from "next/navigation";
import CartPageView from "@/components/CartPageView";

interface CartPageProps {
  params: Promise<{
    tienda: string;
  }>;
}

export default async function CartPage({ params }: CartPageProps) {
  const { tienda } = await params;
  const store = await getStore(tienda);

  if (!store) {
    notFound();
  }

  return <CartPageView store={store} />;
}
