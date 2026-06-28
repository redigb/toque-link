import { getStore } from "@/lib/repos/stores";
import { getProduct } from "@/lib/repos/products";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Image, Send } from "lucide-react";

interface ProductPageProps {
  params: Promise<{
    tienda: string;
    productoId: string;
  }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { tienda, productoId } = await params;

  // 1. Obtener tienda y producto
  const [store, product] = await Promise.all([
    getStore(tienda),
    getProduct(tienda, productoId),
  ]);

  if (!store || !product) {
    notFound();
  }

  // Crear enlace rápido de WhatsApp para comprar solo este producto
  const merchantPhone = store.whatsappPhone || "51999999999"; // Teléfono de la tienda o fallback
  const messageText = `*CONSULTA DE PRODUCTO - ${store.name}*\n--------------------------------\nHola, estoy interesado en este producto:\n- *${product.title}* (S/ ${product.price.toFixed(2)})\n\n¿Tienen disponibilidad?\nVerificado en ToqueLink.`;
  const whatsappUrl = `https://wa.me/${merchantPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(messageText)}`;
  const ctaText = product.ctaText || "Pedir por WhatsApp";

  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between py-12 relative"
      style={
        {
          "--accent": store.theme.accentColor,
          "--accent-hover": `${store.theme.accentColor}dd`,
          "--accent-15": `${store.theme.accentColor}26`,
        } as React.CSSProperties
      }
    >
      {/* Luz ambiental */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[var(--accent-15)] rounded-full blur-[100px] pointer-events-none" />

      {/* Contenido */}
      <main className="max-w-md mx-auto px-6 w-full flex-1 flex flex-col justify-center">
        {/* Enlace Volver */}
        <Link
          href={`/${store.slug}`}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white mb-6 group transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" /> Volver al catálogo de {store.name}
        </Link>

        {/* Ficha de producto */}
        <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 overflow-hidden shadow-2xl relative">
          {/* Badge Stock */}
          <div className="absolute top-4 right-4 z-10">
            {product.inStock ? (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase">
                Disponible
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/10 border border-rose-500/20 text-rose-400 uppercase">
                Agotado
              </span>
            )}
          </div>

          {/* Imagen */}
          <div className="h-64 bg-slate-950 flex items-center justify-center relative">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image className="text-slate-700 w-16 h-16" />
            )}
          </div>

          {/* Detalles */}
          <div className="p-6 space-y-6">
            <div>
              <span className="text-[10px] text-[var(--accent)] font-extrabold uppercase tracking-wider">
                {product.category}
              </span>
              <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
                {product.title}
              </h1>
              <p className="text-slate-400 text-xs mt-3 leading-relaxed">
                {product.description || "Sin descripción adicional."}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800/60">
              <span className="text-xl font-black text-white">
                S/ {product.price.toFixed(2)}
              </span>

              {product.inStock ? (
                <a
                  href={whatsappUrl}
                  style={{ backgroundColor: "var(--accent)" }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-lg tracking-wide hover:brightness-110 active:scale-95 transition-all text-center flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" /> {ctaText}
                </a>
              ) : (
                <span className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-500 uppercase">
                  Agotado
                </span>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6">
        <p className="text-[10px] text-slate-600">
          Desarrollado con ToqueLink &bull; Hackathon H0
        </p>
      </footer>
    </div>
  );
}
