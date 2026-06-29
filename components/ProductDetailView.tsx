"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Sun, Moon, Store, ShoppingBag, ShoppingCart } from "lucide-react";
import { renderMarkdown } from "@/lib/utils/markdown";
import ImageCarousel from "@/components/ImageCarousel";
import { StoreConfig } from "@/lib/repos/stores";
import { Product } from "@/lib/repos/products";

type ThemeMode = "light" | "dark";

interface ProductDetailViewProps {
  store: StoreConfig;
  product: Product;
  similarProducts: Product[];
  carouselImages: string[];
  whatsappUrl: string;
  ctaText: string;
}

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function getThemeStorageKey(storeSlug: string) {
  return `toquelink-catalog-theme:${storeSlug}`;
}

function getStoredColorMode(storeSlug: string, fallback: ThemeMode): ThemeMode {
  if (typeof window === "undefined") return fallback;

  const savedMode = window.localStorage.getItem(getThemeStorageKey(storeSlug));
  return savedMode === "light" || savedMode === "dark" ? savedMode : fallback;
}

export default function ProductDetailView({
  store,
  product,
  similarProducts,
  carouselImages,
  whatsappUrl,
  ctaText,
}: ProductDetailViewProps) {
  const [colorMode, setColorMode] = useState<ThemeMode>(() =>
    getStoredColorMode(store.slug, store.theme.colorMode || "light")
  );

  useEffect(() => {
    window.localStorage.setItem(getThemeStorageKey(store.slug), colorMode);
    window.document.documentElement.classList.remove("dark");
  }, [colorMode, store.slug]);

  const toggleColorMode = () => {
    const nextMode = colorMode === "light" ? "dark" : "light";
    setColorMode(nextMode);
  };

  const getTypographyClass = () => {
    switch (store.theme.typography) {
      case "serif":
        return "font-serif";
      case "mono":
        return "font-mono";
      default:
        return "font-sans";
    }
  };

  const catalogColors =
    colorMode === "dark"
      ? {
          background: "#030712",
          foreground: "#f8fafc",
          surface: "#0b0f19",
          border: "#1e293b",
          primary: "#f8fafc",
          secondary: "#94a3b8",
        }
      : {
          background: "#f8fafc",
          foreground: "#0f172a",
          surface: "#ffffff",
          border: "#e2e8f0",
          primary: "#0f172a",
          secondary: "#475569",
        };

  return (
    <div
      className={`min-h-screen bg-background text-foreground pb-24 relative antialiased ${colorMode === "dark" ? "dark" : "light"} ${getTypographyClass()}`}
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
      {/* NAVBAR SUPERIOR */}
      <nav className="sticky top-0 z-30 w-full border-b border-border-accent/70 bg-background/88 backdrop-blur-xl transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href={`/${store.slug}`} className="flex min-w-0 items-center gap-3 cursor-pointer group">
            <div className="w-9 h-9 rounded-xl bg-surface flex items-center justify-center border border-border-accent shadow-2xs text-[var(--accent)] group-hover:border-[var(--accent)]/40 transition-colors shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block truncate font-extrabold text-xs sm:text-sm tracking-tight text-primary-text uppercase group-hover:text-[var(--accent)] transition-colors">
                {store.name}
              </span>
              <span className="hidden sm:block text-[10px] font-bold text-secondary-text">
                Ficha de producto · Compra por WhatsApp
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href={`/${store.slug}`}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-border-accent bg-surface px-3 py-2 text-xs font-bold text-primary-text transition-colors hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Catalog
            </Link>
            <Link
              href={`/${store.slug}/carrito`}
              className="inline-flex items-center gap-2 rounded-lg border border-border-accent bg-surface px-3 py-2 text-xs font-bold text-primary-text transition-colors hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Carrito
            </Link>

            <div className="hidden md:flex items-center gap-2">
              {store.theme.facebook && (
                <a
                  href={store.theme.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg border border-border-accent bg-surface hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text shadow-2xs cursor-pointer"
                  title="Facebook"
                >
                  <FacebookIcon className="w-3.5 h-3.5" />
                </a>
              )}
              {store.theme.instagram && (
                <a
                  href={store.theme.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg border border-border-accent bg-surface hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text shadow-2xs cursor-pointer"
                  title="Instagram"
                >
                  <InstagramIcon className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="w-[1px] h-4 bg-border-accent/70 hidden sm:block" />

            <button
              onClick={toggleColorMode}
              type="button"
              className="w-9 h-9 rounded-lg border border-border-accent/60 bg-surface hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text cursor-pointer active:scale-95 shadow-2xs"
              title={colorMode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              aria-label={colorMode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            >
              {colorMode === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Luz ambiental */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[var(--accent-15)] rounded-full blur-[120px] pointer-events-none" />

      {/* Contenido */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 w-full flex-1 flex flex-col justify-center pt-8">
        
        {/* Enlace Volver */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <Link
            href={`/${store.slug}`}
            className="inline-flex items-center gap-2 text-xs font-bold text-secondary-text hover:text-primary-text group transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" /> Back to catalog
          </Link>
        </div>

        {/* Ficha de producto Adaptativa en 2 Columnas */}
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-6 rounded-xl bg-surface/70 border border-border-accent overflow-hidden shadow-xs backdrop-blur-md relative p-4 sm:p-5 md:p-6">
          
          {/* Columna Izquierda: Carrusel de Imágenes */}
          <div className="w-full">
            <div className="relative">
              <ImageCarousel images={carouselImages} productTitle={product.title} />

              {/* Badge de disponibilidad */}
              <div className="absolute top-3 left-3 z-10">
                {product.inStock ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-950/85 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white shadow-lg backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                    En stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-rose-950/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white shadow-lg backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-300" />
                    Agotado
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Columna Derecha: Detalles del Producto */}
          <div className="grid gap-5 lg:grid-rows-[1fr_auto]">
            <section className="rounded-xl border border-border-accent/70 bg-background/45 p-5 sm:p-6">
              <span className="text-[9px] text-[var(--accent)] font-extrabold uppercase tracking-widest leading-none block">
                {product.category || "General"}
              </span>
              <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-primary-text tracking-tight leading-tight">
                {product.title}
              </h1>

              <div className="mt-5 grid gap-5 md:grid-cols-[1.1fr_0.9fr] lg:grid-cols-1 xl:grid-cols-[1.1fr_0.9fr]">
                <div
                  className="text-secondary-text text-sm font-semibold leading-relaxed prose prose-slate dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdown(product.description || "") || "No additional description.",
                  }}
                />

                <div className="rounded-lg border border-border-accent/70 bg-surface/70 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-secondary-text">
                    <ShoppingBag className="w-4 h-4 text-[var(--accent)]" />
                    Quick info
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="block text-secondary-text font-bold">Estado</span>
                      <span className="font-extrabold text-primary-text">
                        {product.inStock ? "En stock" : "Agotado"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-secondary-text font-bold">Category</span>
                      <span className="font-extrabold text-primary-text truncate block">
                        {product.category || "General"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <aside className="rounded-xl border border-border-accent bg-background/55 p-5 sm:p-6 shadow-2xs">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-secondary-text">
                    Precio
                  </span>
                  <p className="mt-1 text-3xl font-extrabold text-primary-text tracking-tight">
                    S/ {product.price.toFixed(2)}
                  </p>
                </div>

                {product.inStock ? (
                  <a
                    href={whatsappUrl}
                    style={{ backgroundColor: "var(--accent)" }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-all hover:brightness-110 active:scale-95 cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> {ctaText}
                  </a>
                ) : (
                  <span className="inline-flex items-center justify-center rounded-xl border border-border-accent bg-surface px-5 py-3 text-xs font-extrabold uppercase text-secondary-text leading-none">
                    No disponible
                  </span>
                )}
              </div>
              <p className="mt-3 text-xs font-semibold text-secondary-text">
                El pedido se coordina directamente por WhatsApp con {store.name}.
              </p>
            </aside>
          </div>
        </div>

        {/* Productos recomendados / Similares */}
        {similarProducts.length > 0 && (
          <section className="mt-16 space-y-6">
            <div className="border-t border-border-accent/40 pt-8">
              <h3 className="text-xl font-extrabold text-primary-text tracking-tight">
                Productos Similares
              </h3>
              <p className="text-secondary-text text-xs font-semibold mt-1">
                Explore more available options in the {store.name} catalog.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similarProducts.map((simProduct) => (
                <Link
                  key={simProduct.id}
                  href={`/${store.slug}/${simProduct.id}`}
                  className="group flex flex-col justify-between bg-surface/40 hover:bg-surface border border-border-accent hover:border-[var(--accent)] rounded-xl overflow-hidden shadow-2xs hover:shadow-xs transition-all duration-300 h-full hover:-translate-y-1 cursor-pointer"
                >
                  <div className="h-32 sm:h-40 bg-surface flex items-center justify-center overflow-hidden relative">
                    {simProduct.imageUrl ? (
                      <img
                        src={simProduct.imageUrl.split(",")[0].trim()}
                        alt={simProduct.title}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      />
                    ) : (
                      <span className="text-secondary-text/30 text-xs">Sin Imagen</span>
                    )}
                  </div>
                  <div className="p-3.5 flex flex-col justify-between flex-1 gap-2.5">
                    <div className="space-y-1">
                      <span className="text-[8px] text-[var(--accent)] font-extrabold uppercase tracking-widest leading-none block">
                        {simProduct.category || "General"}
                      </span>
                      <h4 className="text-xs font-bold text-primary-text truncate group-hover:text-[var(--accent)] transition-colors leading-snug">
                        {simProduct.title}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between border-t border-border-accent/30 pt-2 mt-auto">
                      <span className="text-xs font-extrabold text-primary-text">
                        S/ {simProduct.price.toFixed(2)}
                      </span>
                      <span className="text-[9px] font-extrabold text-secondary-text group-hover:text-[var(--accent)] flex items-center gap-0.5 leading-none transition-colors">
                        Ver <span>→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 mt-12">
        <p className="text-[10px] text-secondary-text font-bold">
          Desarrollado con ToqueLink &bull; Hackathon H0
        </p>
      </footer>
    </div>
  );
}
