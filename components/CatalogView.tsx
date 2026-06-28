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
        return "bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-2xl shadow-xl";
      case "flat":
        return "bg-slate-900 rounded-2xl shadow-md";
      case "outline":
        return "border border-slate-800 rounded-2xl bg-transparent";
      default:
        return "bg-slate-900 rounded-2xl";
    }
  };

  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24 relative"
      style={
        {
          "--accent": store.theme.accentColor,
          "--accent-hover": `${store.theme.accentColor}dd`,
          "--accent-15": `${store.theme.accentColor}26`,
          "--accent-30": `${store.theme.accentColor}4d`,
        } as React.CSSProperties
      }
    >
      {/* Luces decorativas */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-[var(--accent-15)] rounded-full blur-[100px] pointer-events-none" />

      {/* HEADER DEL CATALOGO */}
      <header className="max-w-4xl mx-auto px-6 pt-12 pb-8 text-center border-b border-slate-900">
        <div className="w-20 h-20 rounded-full border border-slate-800 bg-slate-900/80 overflow-hidden mx-auto mb-4 flex items-center justify-center shadow-lg">
          {store.theme.logoUrl ? (
            <img
              src={store.theme.logoUrl}
              alt={store.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Store className="text-slate-500 w-8 h-8" />
          )}
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          {store.name}
        </h1>
        <p className="text-slate-400 text-sm mt-1.5 max-w-md mx-auto">
          {store.theme.welcomeMsg || "¡Explora nuestros productos!"}
        </p>
      </header>

      {/* CATEGORÍAS */}
      <div className="max-w-4xl mx-auto px-6 py-6 flex items-center gap-2 overflow-x-auto scrollbar-none sticky top-0 bg-slate-950/80 backdrop-blur-md z-20">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            style={
              selectedCategory === category
                ? { backgroundColor: "var(--accent)", color: "#fff" }
                : {}
            }
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 ${
              selectedCategory === category
                ? "border-transparent"
                : "bg-slate-900/40 border-slate-850 text-slate-400 hover:text-white"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* GRID DE PRODUCTOS */}
      <main className="max-w-4xl mx-auto px-6 py-4">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 border border-slate-900 rounded-2xl bg-slate-900/10 flex flex-col items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-slate-700 mb-3" />
            <p className="text-slate-500 text-sm mt-1">
              No hay productos disponibles en esta categoría.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className={`${getCardClasses()} overflow-hidden flex flex-col justify-between group`}
              >
                {/* Imagen del producto */}
                <Link
                  href={`/${store.slug}/${product.id}`}
                  className="h-36 sm:h-44 bg-slate-950 relative overflow-hidden cursor-pointer flex items-center justify-center block"
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                  ) : (
                    <Image className="text-slate-800 w-10 h-10" />
                  )}
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center backdrop-blur-[1px]">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-rose-500/15 border border-rose-500/30 text-rose-400 uppercase tracking-wider">
                        Agotado
                      </span>
                    </div>
                  )}
                </Link>

                {/* Info del producto */}
                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                  <Link href={`/${store.slug}/${product.id}`} className="cursor-pointer block">
                    <span className="text-[9px] text-[var(--accent)] font-extrabold uppercase tracking-wider">
                      {product.category}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
                      {product.title}
                    </h3>
                  </Link>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-900/50">
                    <span className="text-xs sm:text-sm font-black text-white">
                      S/ {product.price.toFixed(2)}
                    </span>
                    {product.inStock && (
                      <button
                        onClick={() => addToCart(product)}
                        style={{ backgroundColor: "var(--accent)" }}
                        className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-white hover:brightness-110 active:scale-[0.95] transition-all cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border-t sm:border border-slate-800 shadow-2xl rounded-t-2xl sm:rounded-2xl p-6 relative max-h-[85vh] flex flex-col justify-between">
            <button
              onClick={() => setIsCartOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="overflow-y-auto flex-1 space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  Tu Carrito
                </h3>
                <p className="text-slate-500 text-xs mt-0.5">
                  Revisa tu pedido antes de contactar al vendedor.
                </p>
              </div>

              {/* Lista del carrito */}
              <div className="divide-y divide-slate-800/40">
                {cart.map((item) => (
                  <div key={item.product.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="overflow-hidden min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-white truncate">
                        {item.product.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        S/ {item.product.price.toFixed(2)} c/u
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Controles Cantidad */}
                      <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-1">
                        <button
                          onClick={() => removeFromCart(item.product.id, true)}
                          className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white font-bold"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => addToCart(item.product, 1)}
                          className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white font-bold"
                        >
                          +
                        </button>
                      </div>
                      {/* Eliminar */}
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-500 hover:text-rose-400 text-xs font-bold"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total y Checkout */}
            <div className="border-t border-slate-800/60 pt-4 mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm font-medium">Total Estimado</span>
                <span className="text-xl font-black text-white">
                  S/ {cartTotal.toFixed(2)}
                </span>
              </div>

              {!isCheckoutOpen ? (
                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  style={{ backgroundColor: "var(--accent)" }}
                  className="w-full py-3.5 rounded-xl text-sm font-bold text-white shadow-lg tracking-wide text-center block cursor-pointer hover:brightness-110"
                >
                  Continuar al Checkout
                </button>
              ) : (
                <form onSubmit={handleCheckout} className="space-y-4 border-t border-slate-800/60 pt-4">
                  {errorMessage && (
                    <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center font-medium">
                      {errorMessage}
                    </div>
                  )}

                  <div>
                    <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                      Tu Nombre Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Juan Pérez"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none placeholder-slate-700 transition-all text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                      Número de Teléfono / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="999888777"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none placeholder-slate-700 transition-all text-xs"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutOpen(false)}
                      className="flex-1 py-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                    >
                      Atrás
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      style={{ backgroundColor: "var(--accent)" }}
                      className="flex-[2] py-3 rounded-xl text-xs font-bold text-white shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:brightness-110"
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
