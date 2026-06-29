import { getStore } from "@/lib/repos/stores";
import { getProduct } from "@/lib/repos/products";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Image, Send } from "lucide-react";
import { renderMarkdown } from "@/components/ProductsManager";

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
  const catalogMode = store.theme.colorMode || "light";
  const catalogColors =
    catalogMode === "dark"
      ? {
          background: "#090d16",
          foreground: "#f3f4f6",
          surface: "#111827",
          border: "#1e293b",
          primary: "#f3f4f6",
          secondary: "#9ca3af",
        }
      : {
          background: "#faf9f6",
          foreground: "#111827",
          surface: "#f5f4f0",
          border: "#e8e6df",
          primary: "#111827",
          secondary: "#6b7280",
        };

  return (
    <div
      className="min-h-screen bg-background text-foreground font-sans flex flex-col justify-between py-10 sm:py-12 relative"
      style={
        {
          "--accent": store.theme.accentColor,
          "--accent-hover": `${store.theme.accentColor}dd`,
          "--accent-15": `${store.theme.accentColor}26`,
          "--background": catalogColors.background,
          "--foreground": catalogColors.foreground,
          "--surface": catalogColors.surface,
          "--border-color": catalogColors.border,
          "--primary": catalogColors.primary,
          "--secondary": catalogColors.secondary,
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
          className="inline-flex items-center gap-2 text-xs font-black text-secondary-text hover:text-primary-text mb-6 group transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" /> Volver al catálogo de {store.name}
        </Link>

        {/* Ficha de producto */}
        <div className="rounded-[2rem] bg-surface/75 border border-border-accent overflow-hidden shadow-2xl shadow-slate-950/10 relative">
          {/* Badge Stock */}
          <div className="absolute top-4 right-4 z-10">
            {product.inStock ? (
              <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 uppercase">
                Disponible
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-rose-500/10 border border-rose-500/20 text-rose-500 uppercase">
                Agotado
              </span>
            )}
          </div>

          {/* Imagen */}
          <div className="h-72 bg-surface flex items-center justify-center relative">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image className="text-secondary-text/35 w-16 h-16" />
            )}
          </div>

          {/* Detalles */}
          <div className="p-6 space-y-6">
            <div>
              <span className="text-[10px] text-[var(--accent)] font-extrabold uppercase tracking-wider">
                {product.category}
              </span>
              <h1 className="text-3xl font-black text-primary-text tracking-[-0.05em] mt-2">
                {product.title}
              </h1>
              <div 
                className="text-secondary-text text-sm font-semibold mt-3 leading-relaxed prose prose-slate dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ 
                  __html: renderMarkdown(product.description || "") || "Sin descripción adicional." 
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-border-accent">
              <span className="text-2xl font-black text-primary-text tracking-[-0.04em]">
                S/ {product.price.toFixed(2)}
              </span>

              {product.inStock ? (
                <a
                  href={whatsappUrl}
                  style={{ backgroundColor: "var(--accent)" }}
                  className="px-5 py-3 rounded-full text-xs font-black text-white shadow-lg tracking-wide hover:brightness-110 active:scale-95 transition-all text-center flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" /> {ctaText}
                </a>
              ) : (
                <span className="px-4 py-2 rounded-full text-xs font-black bg-surface text-secondary-text uppercase border border-border-accent">
                  Agotado
                </span>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6">
        <p className="text-[10px] text-secondary-text font-bold">
          Desarrollado con ToqueLink &bull; Hackathon H0
        </p>
      </footer>
    </div>
  );
}
