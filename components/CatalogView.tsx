"use client";

import { useState, useTransition } from "react";
import { StoreConfig } from "@/lib/repos/stores";
import { Product } from "@/lib/repos/products";
import { createOrderAction } from "@/lib/actions/orders";
import Link from "next/link";
import { ShoppingCart, Store, ShoppingBag, Image, X, Send } from "lucide-react";

interface CatalogViewProps {
  store: StoreConfig;
  products: Product[];
}

export default function CatalogView({ store, products }: CatalogViewProps) {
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
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [cart, setCart] = useState<Array<{ product: Product; quantity: number }>>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Datos del comprador
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Obtener categorías únicas
  const categories = ["Todos", ...Array.from(new Set(products.map((p) => p.category)))];

  // Filtrar productos
  const filteredProducts =
    selectedCategory === "Todos"
      ? products
      : products.filter((p) => p.category === selectedCategory);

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

  const cartTotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Procesar pedido enviando a WhatsApp y guardando en DB
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!buyerName || !buyerPhone) {
      setErrorMessage("Por favor ingresa tu nombre y número de contacto.");
      return;
    }

    startTransition(async () => {
      const items = cart.map((item) => ({
        productId: item.product.id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
      }));

      // NOTA: Para la demo, si el comerciante no ha configurado un teléfono,
      // redirigimos al número del seed (ej. 51999999999) o un número ficticio.
      // Usaremos un número del cliente o el de prueba por defecto.
      const merchantPhone = "51999999999"; 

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
        // Limpiamos carrito y cerramos modals
        setCart([]);
        setIsCartOpen(false);
        setIsCheckoutOpen(false);
        // Redirigir a WhatsApp
        window.location.href = res.whatsappUrl;
      } else {
        setErrorMessage(res.message || "Ocurrió un error al procesar tu orden.");
      }
    });
  };

  // Clases según el estilo de tarjeta (cardStyle)
  const getCardClasses = () => {
    switch (store.theme.cardStyle) {
      case "glass":
        return "bg-surface/75 border border-border-accent backdrop-blur-md rounded-[1.75rem] shadow-sm hover:shadow-xl hover:shadow-slate-950/10";
      case "flat":
        return "bg-surface border border-border-accent rounded-[1.75rem] shadow-sm";
      case "outline":
        return "border border-border-accent rounded-[1.75rem] bg-background";
      default:
        return "bg-surface border border-border-accent rounded-[1.75rem]";
    }
  };

  return (
    <div
      className="min-h-screen bg-background text-foreground font-sans pb-24 relative"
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
      {/* Luces decorativas */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[420px] h-[420px] bg-[var(--accent-15)] rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute right-0 top-40 w-[320px] h-[320px] bg-primary-text/[0.035] rounded-full blur-[90px] pointer-events-none" />

      {/* HEADER DEL CATALOGO */}
      <header className="max-w-5xl mx-auto px-5 sm:px-6 pt-10 sm:pt-14 pb-8 text-center">
        <div className="w-20 h-20 rounded-[1.6rem] border border-border-accent bg-surface overflow-hidden mx-auto mb-5 flex items-center justify-center shadow-lg shadow-slate-950/5">
          {store.theme.logoUrl ? (
            <img
              src={store.theme.logoUrl}
              alt={store.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Store className="text-secondary-text w-8 h-8" />
          )}
        </div>
        <p className="mb-3 text-xs font-black uppercase tracking-[0.16em]" style={{ color: "var(--accent)" }}>
          Catalogo digital
        </p>
        <h1 className="text-5xl sm:text-7xl font-black leading-[0.86] tracking-[-0.075em] text-primary-text">
          {store.name}
        </h1>
        <p className="text-secondary-text text-base sm:text-lg font-semibold leading-relaxed mt-5 max-w-2xl mx-auto">
          {store.theme.welcomeMsg || "¡Explora nuestros productos!"}
        </p>
      </header>

      {/* CATEGORÍAS */}
      <div className="max-w-5xl mx-auto px-5 sm:px-6 py-4 flex items-center gap-2 overflow-x-auto scrollbar-none sticky top-0 bg-background/82 backdrop-blur-xl z-20 border-y border-border-accent">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            style={
              selectedCategory === category
                ? { backgroundColor: "var(--accent)", color: "#fff" }
                : {}
            }
            className={`px-4 py-2 rounded-full text-xs font-black transition-all border shrink-0 ${
              selectedCategory === category
                ? "border-transparent"
                : "bg-surface/70 border-border-accent text-secondary-text hover:text-primary-text"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* GRID DE PRODUCTOS */}
      <main className="max-w-5xl mx-auto px-5 sm:px-6 py-8">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 border border-border-accent rounded-[2rem] bg-surface/50 flex flex-col items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-secondary-text mb-3" />
            <p className="text-secondary-text text-sm font-semibold mt-1">
              No hay productos disponibles en esta categoría.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className={`${getCardClasses()} overflow-hidden flex flex-col justify-between group`}
              >
                {/* Imagen del producto */}
                <Link
                  href={`/${store.slug}/${product.id}`}
                  className="h-40 sm:h-52 bg-surface relative overflow-hidden cursor-pointer flex items-center justify-center block"
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <Image className="text-secondary-text/35 w-10 h-10" />
                  )}
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-slate-950/75 flex items-center justify-center backdrop-blur-[1px]">
                      <span className="px-3 py-1.5 rounded-full text-[10px] font-black bg-rose-500/15 border border-rose-500/30 text-rose-300 uppercase tracking-wider">
                        Agotado
                      </span>
                    </div>
                  )}
                </Link>

                {/* Info del producto */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <Link href={`/${store.slug}/${product.id}`} className="cursor-pointer block">
                    <span className="text-[9px] text-[var(--accent)] font-extrabold uppercase tracking-wider">
                      {product.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-primary-text truncate mt-1">
                      {product.title}
                    </h3>
                  </Link>

                  <div className="flex items-center justify-between pt-3 border-t border-border-accent">
                    <span className="text-sm sm:text-base font-black text-primary-text">
                      S/ {product.price.toFixed(2)}
                    </span>
                    {product.inStock && (
                      <button
                        onClick={() => addToCart(product)}
                        style={{ backgroundColor: "var(--accent)" }}
                        className="px-3 py-1.5 rounded-full text-[10px] font-black text-white hover:brightness-110 active:scale-[0.95] transition-all cursor-pointer"
                      >
                        Añadir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* FLOATING CART BUTTON */}
      {cartItemCount > 0 && (
        <button
          onClick={() => setIsCartOpen(true)}
          style={{ backgroundColor: "var(--accent)" }}
          className="fixed bottom-6 right-6 z-40 px-5 py-3.5 rounded-full text-white shadow-2xl flex items-center gap-3 cursor-pointer active:scale-95 transition-transform font-bold hover:brightness-110"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="text-sm">Ver Pedido ({cartItemCount})</span>
          <span className="text-xs bg-black/20 px-2 py-0.5 rounded-full">
            S/ {cartTotal.toFixed(2)}
          </span>
        </button>
      )}

      {/* ELIMINADO MODAL DETALLE DE PRODUCTO LOCAL POR REDIRECCIÓN VISTA ID */}

      {/* MODAL CARRITO / DETALLE PEDIDO */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-background border-t sm:border border-border-accent shadow-2xl rounded-t-[2rem] sm:rounded-[2rem] p-6 relative max-h-[85vh] flex flex-col justify-between">
            <button
              onClick={() => setIsCartOpen(false)}
              className="absolute top-4 right-4 text-secondary-text hover:text-primary-text transition-colors flex items-center justify-center w-8 h-8 rounded-full hover:bg-surface"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="overflow-y-auto flex-1 space-y-6">
              <div>
                <h3 className="text-2xl font-black text-primary-text tracking-[-0.04em]">
                  Tu Carrito
                </h3>
                <p className="text-secondary-text text-xs font-semibold mt-1">
                  Revisa tu pedido antes de contactar al vendedor.
                </p>
              </div>

              {/* Lista del carrito */}
              <div className="divide-y divide-border-accent">
                {cart.map((item) => (
                  <div key={item.product.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="overflow-hidden min-w-0 flex-1">
                      <h4 className="text-sm font-black text-primary-text truncate">
                        {item.product.title}
                      </h4>
                      <p className="text-xs text-secondary-text font-semibold mt-0.5">
                        S/ {item.product.price.toFixed(2)} c/u
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Controles Cantidad */}
                      <div className="flex items-center bg-surface border border-border-accent rounded-full p-1">
                        <button
                          onClick={() => removeFromCart(item.product.id, true)}
                          className="w-6 h-6 flex items-center justify-center text-secondary-text hover:text-primary-text font-black"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-black text-primary-text">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => addToCart(item.product, 1)}
                          className="w-6 h-6 flex items-center justify-center text-secondary-text hover:text-primary-text font-black"
                        >
                          +
                        </button>
                      </div>
                      {/* Eliminar */}
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-secondary-text hover:text-rose-500 text-xs font-black"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total y Checkout */}
            <div className="border-t border-border-accent pt-4 mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-secondary-text text-sm font-bold">Total Estimado</span>
                <span className="text-xl font-black text-primary-text">
                  S/ {cartTotal.toFixed(2)}
                </span>
              </div>

              {!isCheckoutOpen ? (
                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  style={{ backgroundColor: "var(--accent)" }}
                  className="w-full py-3.5 rounded-full text-sm font-black text-white shadow-lg tracking-wide text-center block cursor-pointer hover:brightness-110"
                >
                  Continuar al Checkout
                </button>
              ) : (
                <form onSubmit={handleCheckout} className="space-y-4 border-t border-border-accent pt-4">
                  {errorMessage && (
                    <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center font-medium">
                      {errorMessage}
                    </div>
                  )}

                  <div>
                    <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] mb-1.5">
                      Tu Nombre Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Juan Pérez"
                      className="w-full px-4 py-2.5 rounded-full bg-background border border-border-accent text-primary-text outline-none placeholder:text-secondary-text/40 transition-all text-xs font-bold focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] mb-1.5">
                      Número de Teléfono / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="999888777"
                      className="w-full px-4 py-2.5 rounded-full bg-background border border-border-accent text-primary-text outline-none placeholder:text-secondary-text/40 transition-all text-xs font-bold focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutOpen(false)}
                      className="flex-1 py-3 rounded-full text-xs font-black bg-surface hover:bg-border-accent text-primary-text transition-colors"
                    >
                      Atrás
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      style={{ backgroundColor: "var(--accent)" }}
                      className="flex-[2] py-3 rounded-full text-xs font-black text-white shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:brightness-110"
                    >
                      {isPending ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" /> Enviar Pedido a WhatsApp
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
    </div>
  );
}
