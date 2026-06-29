"use client";

import { useDeferredValue, useState, useTransition, useRef, useEffect } from "react";
import { StoreConfig } from "@/lib/repos/stores";
import { Product } from "@/lib/repos/products";
import { createOrderAction } from "@/lib/actions/orders";
import Link from "next/link";
import {
  ShoppingCart,
  Store,
  ShoppingBag,
  Image as ImageIcon,
  X,
  Send,
  Search,
  ArrowUpRight,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon
} from "lucide-react";

type ThemeMode = "light" | "dark";

function getThemeStorageKey(storeSlug: string) {
  return `toquelink-catalog-theme:${storeSlug}`;
}

function getStoredColorMode(storeSlug: string, fallback: ThemeMode): ThemeMode {
  if (typeof window === "undefined") return fallback;

  const savedMode = window.localStorage.getItem(getThemeStorageKey(storeSlug));
  return savedMode === "light" || savedMode === "dark" ? savedMode : fallback;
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

interface CatalogViewProps {
  store: StoreConfig;
  products: Product[];
}

type CartItem = { product: Product; quantity: number };

function getCartStorageKey(storeSlug: string) {
  return `toquelink-cart:${storeSlug}`;
}

function getStoredCart(storeSlug: string): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const rawCart = window.localStorage.getItem(getCartStorageKey(storeSlug));
    if (!rawCart) return [];

    const parsedCart = JSON.parse(rawCart) as CartItem[];
    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch {
    return [];
  }
}

export default function CatalogView({ store, products }: CatalogViewProps) {
  const [colorMode, setColorMode] = useState<ThemeMode>(() =>
    getStoredColorMode(store.slug, store.theme.colorMode || "light")
  );
  const isFurnixTemplate = store.theme.template === "furnix";

  useEffect(() => {
    window.localStorage.setItem(getThemeStorageKey(store.slug), colorMode);
    window.document.documentElement.classList.remove("dark");
  }, [colorMode, store.slug]);

  const toggleColorMode = () => {
    const nextMode = colorMode === "light" ? "dark" : "light";
    setColorMode(nextMode);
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

  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [cart, setCart] = useState<CartItem[]>(() => getStoredCart(store.slug));
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const merchantPhone = store.whatsappPhone || "51999999999";
  const cleanMerchantPhone = merchantPhone.replace(/[^0-9]/g, "");
  const whatsappMessage = `Hola ${store.name}, quiero hacer una consulta sobre sus productos.`;
  const whatsappUrl = `https://wa.me/${cleanMerchantPhone}?text=${encodeURIComponent(whatsappMessage)}`;

  const getProductWhatsappUrl = (product: Product) => {
    const message = `Hi ${store.name}, I'd like to ask about this product:\n\n*${product.title}*\nPrice: S/ ${product.price.toFixed(2)}\nCategory: ${product.category || "General"}\n\nIs it still available?`;
    return `https://wa.me/${cleanMerchantPhone}?text=${encodeURIComponent(message)}`;
  };

  // Ref for category carousel scroll
  const categoriesRef = useRef<HTMLDivElement>(null);

  // Datos del comprador
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Get unique categories
  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
  ];
  const normalizedSearch = deferredSearchQuery.trim().toLowerCase();

  // Filtrar productos
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "Todos" || product.category === selectedCategory;
    const matchesSearch =
      !normalizedSearch ||
      [product.title, product.category, product.description]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(normalizedSearch));

    return matchesCategory && matchesSearch;
  });

  // Agregar al carrito
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  // Quitar o reducir cantidad del carrito
  const removeFromCart = (productId: string, reduceOnly = false) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === productId);
      if (!existing) return prev;

      if (reduceOnly && existing.quantity > 1) {
        return prev.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prev.filter((item) => item.product.id !== productId);
    });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((favId) => favId !== id) : [...prev, id]
    );
  };

  const scrollCategories = (direction: "left" | "right") => {
    if (categoriesRef.current) {
      const scrollAmount = 240;
      categoriesRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const cartTotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    window.localStorage.setItem(getCartStorageKey(store.slug), JSON.stringify(cart));
  }, [cart, store.slug]);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!buyerName || !buyerPhone) {
      setErrorMessage("Please enter your name and contact number.");
      return;
    }

    startTransition(async () => {
      const items = cart.map((item) => ({
        productId: item.product.id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
      }));

      const res = await createOrderAction(
        store.slug,
        store.name,
        buyerName,
        buyerPhone,
        items,
        cartTotal,
        merchantPhone
      );

      if (res.success && res.whatsappUrl) {
        setCart([]);
        setIsCartOpen(false);
        setIsCheckoutOpen(false);
        window.location.href = res.whatsappUrl;
      } else {
        setErrorMessage(res.message || "An error occurred while processing your order.");
      }
    });
  };

  const getCardClasses = () => {
    switch (store.theme.cardStyle) {
      case "glass":
        return "bg-surface/75 border border-border-accent backdrop-blur-md rounded-2xl shadow-xs hover:shadow-md transition-all duration-350 hover:-translate-y-1";
      case "flat":
        return "bg-surface border border-border-accent rounded-2xl shadow-xs hover:shadow-md transition-all duration-350 hover:-translate-y-1";
      case "outline":
        return "border border-border-accent rounded-2xl bg-background hover:border-[var(--accent)]/45 transition-all duration-350 hover:-translate-y-1";
      default:
        return "bg-surface border border-border-accent rounded-2xl hover:shadow-md transition-all duration-350 hover:-translate-y-1";
    }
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

  const categoryGradients = [
    "from-orange-500 to-amber-500 shadow-orange-500/25",
    "from-blue-600 to-cyan-500 shadow-blue-500/25",
    "from-emerald-500 to-teal-500 shadow-emerald-500/25",
    "from-pink-500 to-rose-500 shadow-pink-500/25",
    "from-indigo-600 to-violet-500 shadow-indigo-500/25",
    "from-violet-600 to-fuchsia-500 shadow-violet-500/25"
  ];

  return (
    <div
      className={`min-h-screen bg-background text-foreground pb-24 relative antialiased ${colorMode === "dark" ? "dark" : "light"} ${getTypographyClass()}`}
      style={
        {
          "--accent": store.theme.accentColor,
          "--accent-hover": `${store.theme.accentColor}dd`,
          "--accent-15": `${store.theme.accentColor}26`,
          "--accent-30": `${store.theme.accentColor}4d`,
          "--background": catalogColors.background,
          "--foreground": catalogColors.foreground,
          "--surface": catalogColors.surface,
          "--border-color": catalogColors.border,
          "--primary": catalogColors.primary,
          "--secondary": catalogColors.secondary,
        } as React.CSSProperties
      }
    >
      {/* NAVBAR SUPERIOR ESTILO INSTITUCIONAL GLOBAL (OBLIGATORIO) */}
      <nav className="sticky top-0 z-30 w-full border-b border-border-accent/70 bg-surface/85 backdrop-blur-md transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">

          {/* Izquierda: Logotipo y Nombre */}
          <Link href={`/${store.slug}`} className="flex items-center gap-2.5 cursor-pointer group">
            <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center border border-[var(--accent)]/20 shadow-2xs text-[var(--accent)] group-hover:scale-105 transition-transform shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-xs sm:text-sm tracking-tight text-primary-text uppercase group-hover:text-[var(--accent)] transition-colors">
              {store.name}
            </span>
          </Link>

          {/* Derecha: Redes, Selector de Modo Claro/Oscuro y Bolsa de pedido */}
          <div className="flex items-center gap-3">
            {/* Redes */}
            <div className="flex items-center gap-2">
              {store.theme.facebook && (
                <a
                  href={store.theme.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg border border-border-accent bg-background/50 hover:bg-background hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text shadow-2xs cursor-pointer"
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
                  className="w-7 h-7 rounded-lg border border-border-accent bg-background/50 hover:bg-background hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text shadow-2xs cursor-pointer"
                  title="Instagram"
                >
                  <InstagramIcon className="w-3.5 h-3.5" />
                </a>
              )}
              {store.theme.tiktok && (
                <a
                  href={store.theme.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 h-7 rounded-lg border border-border-accent bg-background/50 hover:bg-background hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text text-[9px] font-black uppercase tracking-wider shadow-2xs cursor-pointer"
                  title="TikTok"
                >
                  TikTok
                </a>
              )}
            </div>

            {/* Separador visual */}
            <div className="w-[1px] h-4 bg-border-accent/70 hidden sm:block" />

            {/* Client light/dark theme toggle button */}
            <button
              onClick={toggleColorMode}
              type="button"
              className="w-8 h-8 rounded-lg border border-border-accent/60 bg-background/50 hover:bg-background hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text cursor-pointer active:scale-95 shadow-2xs"
              title={colorMode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              aria-label={colorMode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            >
              {colorMode === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
            </button>

            {/* Quick Cart button */}
            {cartItemCount > 0 && (
              <button
                onClick={() => setIsCartOpen(true)}
                className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white hover:brightness-110 transition-all flex items-center justify-center relative cursor-pointer active:scale-95 shadow-2xs border border-white/5"
                title="Ver pedido actual"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-[8px] font-black text-white px-1.5 py-0.5 rounded-full leading-none border border-background">
                  {cartItemCount}
                </span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* RENDERIZADO CONDICIONAL DE PLANTILLAS */}
      {isFurnixTemplate ? (
        /* ==================== VISTA 1: PLANTILLA FURNIX ==================== */
        <>
          {/* Hero */}
          {store.theme.showHeroBanner !== false && (
            <header className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-4">
              <div className="relative overflow-hidden rounded-2xl border border-border-accent bg-surface/50 backdrop-blur-md shadow-xs p-6 sm:p-10 lg:p-12 text-center space-y-4">
                <div className="absolute -left-16 -top-16 w-80 h-80 bg-orange-355/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -right-16 -bottom-16 w-80 h-80 bg-indigo-505/10 rounded-full blur-3xl pointer-events-none" />
                {store.theme.bannerUrl && (
                  <img src={store.theme.bannerUrl} alt="Portada" className="absolute inset-0 w-full h-full object-cover opacity-15" />
                )}

                <div className="relative z-10 flex justify-center">
                  <div className="h-14 w-14 overflow-hidden rounded-2xl border border-border-accent bg-surface shadow-2xs flex items-center justify-center shrink-0">
                    {store.theme.logoUrl ? (
                      <img src={store.theme.logoUrl} alt={store.name} className="h-full w-full object-cover" />
                    ) : (
                      <Store className="h-6 w-6 text-secondary-text" />
                    )}
                  </div>
                </div>

                <div className="relative z-10 space-y-3 max-w-4xl mx-auto">
                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-primary-text uppercase leading-none bg-clip-text text-transparent bg-gradient-to-r from-primary-text via-primary-text/90 to-primary-text/65">
                    Find Your Dream Furniture
                  </h1>
                  <p className="text-secondary-text text-xs sm:text-sm font-semibold max-w-xl mx-auto leading-relaxed">
                    {store.theme.welcomeMsg || "Explore world-class handcrafted designs."}
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-center gap-4 w-full pt-4">
                  <button
                    onClick={() => scrollCategories("left")}
                    className="w-9 h-9 rounded-full bg-slate-950 text-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0 hidden sm:flex border border-white/5"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div
                    ref={categoriesRef}
                    className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none scroll-smooth w-full max-w-5xl justify-start sm:justify-center px-4"
                  >
                    {categories.map((category, index) => {
                      const isSelected = selectedCategory === category;
                      const categoryCount =
                        category === "Todos"
                          ? products.length
                          : products.filter((p) => p.category === category).length;
                      const gradient = categoryGradients[index % categoryGradients.length];

                      return (
                        <button
                          key={category}
                          onClick={() => setSelectedCategory(category)}
                          className={`w-28 h-28 sm:w-32 sm:h-32 rounded-2xl flex flex-col items-center justify-center p-3.5 transition-all duration-300 hover:scale-103 shrink-0 cursor-pointer text-center relative overflow-hidden group border ${isSelected
                              ? `bg-gradient-to-br ${gradient} border-transparent text-white shadow-lg`
                              : "bg-surface text-secondary-text border-border-accent/80 hover:text-primary-text hover:bg-surface/80"
                            }`}
                        >
                          {isSelected && <span className="absolute -right-4 -top-4 w-12 h-12 bg-white/10 rounded-full blur-md" />}
                          <span className="text-[10px] font-black uppercase tracking-wider leading-tight max-w-[80px] break-words relative z-10">
                            {category}
                          </span>
                          <span className={`mt-3 px-2 py-0.5 rounded-md text-[9px] font-extrabold relative z-10 ${isSelected ? "bg-white/20 text-white" : "bg-black/5 dark:bg-white/5 text-secondary-text"
                            }`}>
                            {categoryCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => scrollCategories("right")}
                    className="w-9 h-9 rounded-full bg-slate-950 text-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0 hidden sm:flex border border-white/5"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </header>
          )}

          {/* Main Bento Grid */}
          <main id="productos" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className={`grid gap-8 ${store.theme.showBentoBanners !== false ? "lg:grid-cols-[1fr_300px]" : "grid-cols-1"} lg:items-start`}>

              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-border-accent/40 pb-4">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-secondary-text">AVAILABLE SELECTION</p>
                    <h3 className="text-xl font-extrabold tracking-tight text-primary-text">
                      {selectedCategory === "All" ? "Full catalog" : selectedCategory}
                    </h3>
                  </div>
                  <p className="text-xs font-bold text-secondary-text">
                    {filteredProducts.length} producto{filteredProducts.length === 1 ? "" : "s"}
                  </p>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="text-center py-20 border border-border-accent rounded-2xl bg-surface/50 flex flex-col items-center justify-center dot-grid relative overflow-hidden">
                    <div className="w-12 h-12 rounded-xl bg-background border border-border-accent flex items-center justify-center shadow-2xs text-secondary-text mb-4">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <p className="text-secondary-text text-sm font-semibold relative z-10">No products match your search.</p>
                  </div>
                ) : (
                  <div className={`grid grid-cols-2 gap-5 sm:gap-6 ${store.theme.showBentoBanners !== false ? "xl:grid-cols-3" : "sm:grid-cols-3 lg:grid-cols-4"}`}>
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className={`${getCardClasses()} overflow-hidden flex flex-col justify-between group h-full bg-surface`}
                      >
                        <div className="h-44 sm:h-56 bg-slate-50 dark:bg-slate-900/40 relative overflow-hidden flex items-center justify-center">
                          <Link href={`/${store.slug}/${product.id}`} className="w-full h-full cursor-pointer flex items-center justify-center block">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl.split(",")[0].trim()}
                                alt={product.title}
                                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                              />
                            ) : (
                              <ImageIcon className="text-secondary-text/30 w-8 h-8" />
                            )}
                          </Link>

                          <div className="absolute bottom-3 left-3 right-12 py-1 px-3 bg-[#e2f16b] text-slate-950 text-[9px] font-black uppercase tracking-wider rounded-md truncate shadow-xs">
                            {product.category || "General"}
                          </div>

                          {product.inStock && (
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-950/85 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-white shadow-lg backdrop-blur-md">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                              En stock
                            </span>
                          )}

                          {!product.inStock && (
                            <div className="absolute inset-0 bg-slate-950/65 flex items-center justify-center backdrop-blur-xs">
                              <span className="px-3 py-1.5 rounded-lg text-[9px] font-extrabold bg-rose-500 text-white uppercase tracking-widest shadow-md">Agotado</span>
                            </div>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link href={`/${store.slug}/${product.id}`} className="cursor-pointer block truncate flex-1">
                                <h3 className="text-sm font-bold text-primary-text leading-snug truncate group-hover:text-[var(--accent)] transition-colors duration-300">
                                  {product.title}
                                </h3>
                              </Link>
                              <button
                                onClick={() => toggleFavorite(product.id)}
                                className="text-secondary-text hover:text-rose-500 transition-colors cursor-pointer shrink-0"
                              >
                                <Heart className={`w-4.5 h-4.5 ${favorites.includes(product.id) ? "fill-rose-500 text-rose-500" : "text-slate-400"}`} />
                              </button>
                            </div>
                            {product.description && (
                              <p className="text-[11px] text-secondary-text font-medium line-clamp-2 leading-relaxed">
                                {product.description}
                              </p>
                            )}
                          </div>

                          <div className="space-y-3 pt-3.5 border-t border-border-accent/40 mt-auto">
                            <span className="block text-base font-extrabold text-primary-text tracking-tight">S/ {product.price.toFixed(2)}</span>
                            {product.inStock && (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => addToCart(product)}
                                  className="rounded-lg border border-border-accent bg-background px-3 py-2 text-[10px] font-extrabold text-primary-text transition-all hover:border-[var(--accent)]/40 hover:text-[var(--accent)] active:scale-95 cursor-pointer"
                                >
                                  Carrito
                                </button>
                                <a
                                  href={getProductWhatsappUrl(product)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-extrabold text-white shadow-xs transition-all hover:opacity-90 active:scale-95 dark:bg-white dark:text-slate-950"
                                >
                                  <Send className="h-3 w-3" /> Consultar
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Sidebar de Banners Bento */}
              {store.theme.showBentoBanners !== false && (
                <aside className="space-y-6 lg:sticky lg:top-20">
                  {store.theme.bannerPromo1Url ? (
                    <div className="relative overflow-hidden rounded-2xl border border-border-accent shadow-md group">
                      <img src={store.theme.bannerPromo1Url} alt="Promotion" className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-500" />
                      <a href={whatsappUrl} target="_blank" rel="noreferrer" className="absolute inset-0 z-10" />
                    </div>
                  ) : (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-rose-500 to-pink-500 p-6 text-white shadow-md border border-white/5 group">
                      <div className="absolute -right-8 -top-8 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
                      <div className="relative z-10 space-y-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[9px] font-extrabold bg-white/20 text-white uppercase tracking-wider">Descuento Especial</span>
                        <div className="space-y-1">
                          <h4 className="text-2xl font-black tracking-tight leading-none">20% OFF</h4>
                          <p className="text-xs font-bold text-white/95 uppercase tracking-wide">En Muebles de Sala</p>
                        </div>
                        <p className="text-[11px] text-white/80 font-medium leading-relaxed">Actualiza tu espacio con nuestros acabados de alta costura.</p>
                        <div className="pt-2">
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-white text-slate-950 px-3.5 py-2 rounded-lg hover:scale-102 transition-transform cursor-pointer"
                          >
                            Browse Catalog <ArrowUpRight className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {store.theme.bannerPromo2Url ? (
                    <div className="relative overflow-hidden rounded-2xl border border-border-accent shadow-md group">
                      <img src={store.theme.bannerPromo2Url} alt="Guarantee" className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-500" />
                    </div>
                  ) : (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-800 p-6 text-white shadow-md border border-white/5 group">
                      <div className="absolute -left-8 -bottom-8 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
                      <div className="relative z-10 flex flex-col justify-between h-full space-y-8">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-extrabold text-[10px] tracking-wider uppercase text-blue-200">{store.name}</span>
                            <h4 className="text-base font-extrabold tracking-tight mt-1 leading-snug">Artisan Guarantee</h4>
                          </div>
                          <div className="w-7 h-7 rounded-full bg-white/10 backdrop-blur-xs flex items-center justify-center">
                            <ArrowUpRight className="w-3.5 h-3.5 text-white" />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <p className="text-xs text-white/85 font-semibold leading-relaxed">Premium fast WhatsApp shopping experience.</p>
                          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[9px] font-bold text-white/60">
                            <span>Desarrollado con ToqueLink</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border border-border-accent bg-surface/75 p-5 backdrop-blur-md shadow-2xs space-y-4">
                    <h4 className="text-[10px] font-extrabold tracking-wider uppercase text-secondary-text">Canal de Ventas Directo</h4>
                    <p className="text-[11px] text-secondary-text font-semibold leading-relaxed">Pick your favorite items, go to cart and send them in a single message to coordinate.</p>
                  </div>
                </aside>
              )}

            </div>
          </main>
        </>
      ) : (
        /* ==================== VISTA 2: PLANTILLA MINIMALISTA CLÁSICA ==================== */
        <>
          {/* Header/Hero */}
          {store.theme.showHeroBanner !== false && (
            <header className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8 text-center space-y-4">
              <div className="flex justify-center mb-4 relative z-10">
                <div className="h-16 w-16 overflow-hidden rounded-2xl border border-border-accent bg-surface shadow-2xs flex items-center justify-center relative">
                  {store.theme.logoUrl ? (
                    <img src={store.theme.logoUrl} alt={store.name} className="h-full w-full object-cover" />
                  ) : (
                    <Store className="h-8 w-8 text-secondary-text" />
                  )}
                </div>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-primary-text uppercase leading-none bg-clip-text text-transparent bg-gradient-to-r from-primary-text to-primary-text/80 relative z-10">
                {store.name}
              </h1>
              <p className="text-secondary-text text-xs sm:text-sm font-semibold max-w-xl mx-auto leading-relaxed relative z-10">
                {store.theme.welcomeMsg || "Welcome to our store!"}
              </p>
            </header>
          )}

          {/* Timeline de Compra Simple */}
          {/* Simple Purchase Timeline */}
          {store.theme.showTimeline !== false && (
            <section className="max-w-4xl mx-auto px-4 sm:px-6 mb-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-surface/40 border border-border-accent/80 p-5 rounded-2xl backdrop-blur-md shadow-2xs">
                {[
                  { step: "1", title: "Choose products", desc: "Browse and add to order." },
                  { step: "2", title: "Complete checkout", desc: "Enter your details quickly." },
                  { step: "3", title: "Send to WhatsApp", desc: "We'll coordinate payment and delivery." }
                ].map((t) => (
                  <div key={t.step} className="flex gap-3 items-start">
                    <span className="w-6 h-6 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center text-xs font-black shrink-0">
                      {t.step}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-primary-text">{t.title}</h4>
                      <p className="text-[10px] text-secondary-text font-semibold mt-0.5 leading-snug">{t.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Search and Categories */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full md:w-auto">
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer whitespace-nowrap border ${isSelected
                        ? "bg-primary-text border-primary-text text-background"
                        : "bg-surface border-border-accent text-secondary-text hover:text-primary-text"
                      }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {store.theme.showHeaderSearch !== false && (
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-text/50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-full border border-border-accent bg-surface/70 py-2.5 pl-9 pr-4 text-xs font-bold text-primary-text outline-none focus:border-[var(--accent)]"
                />
              </div>
            )}
          </section>

          {/* Product Grid */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 border border-border-accent rounded-2xl bg-surface/50 flex flex-col items-center justify-center">
                <p className="text-secondary-text text-sm font-semibold">No products match your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className={`${getCardClasses()} overflow-hidden flex flex-col justify-between group h-full bg-surface`}
                  >
                    <div className="h-40 sm:h-48 bg-surface relative overflow-hidden flex items-center justify-center">
                      <Link href={`/${store.slug}/${product.id}`} className="w-full h-full cursor-pointer flex items-center justify-center block">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl.split(",")[0].trim()}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        ) : (
                          <ImageIcon className="text-secondary-text/30 w-8 h-8" />
                        )}
                      </Link>
                      {product.inStock ? (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-950/85 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-white shadow-lg backdrop-blur-md">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                          In Stock
                        </span>
                      ) : (
                        <span className="absolute inset-0 bg-slate-950/60 flex items-center justify-center backdrop-blur-xs">
                          <span className="px-3 py-1.5 rounded-lg text-[9px] font-extrabold bg-rose-500 text-white uppercase tracking-widest shadow-md">Out of Stock</span>
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[8px] text-[var(--accent)] font-extrabold uppercase tracking-widest leading-none block">
                          {product.category || "General"}
                        </span>
                        <Link href={`/${store.slug}/${product.id}`} className="cursor-pointer block">
                          <h3 className="text-sm font-bold text-primary-text leading-snug truncate group-hover:text-[var(--accent)] transition-colors duration-300">
                            {product.title}
                          </h3>
                        </Link>
                        {product.description && (
                          <p className="text-[11px] text-secondary-text font-medium line-clamp-2 leading-relaxed">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3 pt-3.5 border-t border-border-accent/40 mt-auto">
                        <span className="block text-base font-extrabold text-primary-text tracking-tight">S/ {product.price.toFixed(2)}</span>
                        {product.inStock && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => addToCart(product)}
                              className="rounded-lg border border-border-accent bg-background px-3 py-2 text-[10px] font-extrabold text-primary-text transition-all hover:border-[var(--accent)]/40 hover:text-[var(--accent)] active:scale-95 cursor-pointer"
                            >
                              Cart
                            </button>
                            <a
                              href={getProductWhatsappUrl(product)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-extrabold text-white shadow-xs transition-all hover:opacity-90 active:scale-95 dark:bg-white dark:text-slate-950"
                            >
                              <Send className="h-3 w-3" /> Inquire
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </>
      )}

      {/* FLOATING CART BUTTON */}
      {cartItemCount > 0 && (
        <Link
          href={`/${store.slug}/carrito`}
          style={{ backgroundColor: "var(--accent)" }}
          className="fixed bottom-6 right-6 z-40 px-5 py-3.5 rounded-xl text-white shadow-lg flex items-center gap-3 cursor-pointer active:scale-95 transition-all font-bold hover:brightness-110 hover:shadow-xl hover:shadow-[var(--accent)]/15"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="text-xs">View Order ({cartItemCount})</span>
          <span className="text-xs bg-black/20 px-2 py-0.5 rounded-md font-extrabold">
            S/ {cartTotal.toFixed(2)}
          </span>
        </Link>
      )}

      {/* MODAL CART / ORDER DETAIL */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-background border-t sm:border border-border-accent shadow-2xl rounded-t-2xl sm:rounded-2xl p-6 relative max-h-[85vh] flex flex-col justify-between">
            <button
              onClick={() => setIsCartOpen(false)}
              className="absolute top-4 right-4 text-secondary-text hover:text-primary-text transition-colors flex items-center justify-center w-8 h-8 rounded-lg hover:bg-surface cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="overflow-y-auto flex-1 space-y-6">
              <div>
                <h3 className="text-xl font-extrabold text-primary-text tracking-tight">Your Cart</h3>
                <p className="text-secondary-text text-xs font-semibold mt-0.5">Review your order before contacting the seller.</p>
              </div>

              <div className="divide-y divide-border-accent/65">
                {cart.map((item) => (
                  <div key={item.product.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="overflow-hidden min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-primary-text truncate">{item.product.title}</h4>
                      <p className="text-xs text-secondary-text font-semibold mt-0.5">S/ {item.product.price.toFixed(2)} ea</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center bg-surface border border-border-accent rounded-lg p-0.5">
                        <button
                          onClick={() => removeFromCart(item.product.id, true)}
                          className="w-6 h-6 flex items-center justify-center text-secondary-text hover:text-primary-text font-extrabold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-extrabold text-primary-text">{item.quantity}</span>
                        <button
                          onClick={() => addToCart(item.product, 1)}
                          className="w-6 h-6 flex items-center justify-center text-secondary-text hover:text-primary-text font-extrabold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-secondary-text hover:text-rose-500 text-xs font-bold cursor-pointer transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border-accent pt-4 mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-secondary-text text-xs font-bold">Estimated Total</span>
                <span className="text-lg font-extrabold text-primary-text">S/ {cartTotal.toFixed(2)}</span>
              </div>

              {!isCheckoutOpen ? (
                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  style={{ backgroundColor: "var(--accent)" }}
                  className="w-full py-3 rounded-xl text-xs font-bold text-white shadow-sm tracking-wide text-center block cursor-pointer hover:brightness-110"
                >
                  Continue to Checkout
                </button>
              ) : (
                <form onSubmit={handleCheckout} className="space-y-4 border-t border-border-accent pt-4">
                  {errorMessage && (
                    <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center font-medium">{errorMessage}</div>
                  )}

                  <div>
                    <label className="block text-secondary-text text-[9px] font-extrabold uppercase tracking-widest mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="John Smith"
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border-accent text-primary-text outline-none placeholder:text-secondary-text/30 transition-all text-xs font-bold focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="block text-secondary-text text-[9px] font-extrabold uppercase tracking-widest mb-1.5">Phone / WhatsApp Number</label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="999888777"
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border-accent text-primary-text outline-none placeholder:text-secondary-text/30 transition-all text-xs font-bold focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutOpen(false)}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-surface hover:bg-border-accent text-primary-text transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      style={{ backgroundColor: "var(--accent)" }}
                      className="flex-[2] py-2.5 rounded-xl text-xs font-bold text-white shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:brightness-110 cursor-pointer"
                    >
                      {isPending ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" /> Send Order to WhatsApp
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CATALOG FOOTER */}
      <footer className="text-center py-8 mt-16 border-t border-border-accent/40 bg-surface/30 backdrop-blur-xs relative z-10 max-w-7xl mx-auto px-4 rounded-t-2xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-5xl mx-auto">
          {/* Merchant Copyright */}
          <p className="text-[10px] text-secondary-text font-extrabold uppercase tracking-wide">
            {store.theme.footerText || `© 2026 ${store.name}. All rights reserved.`}
          </p>

          {/* Social Media Footer */}
          <div className="flex items-center gap-4">
            {store.theme.facebook && (
              <a
                href={store.theme.facebook}
                target="_blank"
                rel="noreferrer"
                className="w-7 h-7 rounded-lg border border-border-accent bg-surface hover:bg-background/80 hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text shadow-2xs cursor-pointer"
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
                className="w-7 h-7 rounded-lg border border-border-accent bg-surface hover:bg-background/80 hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text shadow-2xs cursor-pointer"
                title="Instagram"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
              </a>
            )}
            {store.theme.tiktok && (
              <a
                href={store.theme.tiktok}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 h-7 rounded-lg border border-border-accent bg-surface hover:bg-background/80 hover:text-[var(--accent)] transition-all flex items-center justify-center text-secondary-text text-[9px] font-black uppercase tracking-wider shadow-2xs cursor-pointer"
                title="TikTok"
              >
                TikTok
              </a>
            )}
          </div>

          {/* ToqueLink Credits */}
          <p className="text-[9px] text-secondary-text/50 font-bold uppercase tracking-widest">
            Powered by ToqueLink &bull; H0
          </p>
        </div>
      </footer>
    </div>
  );
}
