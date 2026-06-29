"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Minus, Moon, Plus, Send, ShoppingCart, Sun, Trash2 } from "lucide-react";
import { createOrderAction } from "@/lib/actions/orders";
import { Product } from "@/lib/repos/products";
import { StoreConfig } from "@/lib/repos/stores";

type CartItem = { product: Product; quantity: number };
type ThemeMode = "light" | "dark";

interface CartPageViewProps {
  store: StoreConfig;
}

function getCartStorageKey(storeSlug: string) {
  return `toquelink-cart:${storeSlug}`;
}

function getThemeStorageKey(storeSlug: string) {
  return `toquelink-catalog-theme:${storeSlug}`;
}

function getStoredColorMode(storeSlug: string, fallback: ThemeMode): ThemeMode {
  if (typeof window === "undefined") return fallback;

  const savedMode = window.localStorage.getItem(getThemeStorageKey(storeSlug));
  return savedMode === "light" || savedMode === "dark" ? savedMode : fallback;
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

export default function CartPageView({ store }: CartPageViewProps) {
  const [cart, setCart] = useState<CartItem[]>(() => getStoredCart(store.slug));
  const [colorMode, setColorMode] = useState<ThemeMode>(() =>
    getStoredColorMode(store.slug, store.theme.colorMode || "light")
  );
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const cartTotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    window.localStorage.setItem(getCartStorageKey(store.slug), JSON.stringify(cart));
  }, [cart, store.slug]);

  useEffect(() => {
    window.localStorage.setItem(getThemeStorageKey(store.slug), colorMode);
    window.document.documentElement.classList.remove("dark");
  }, [colorMode, store.slug]);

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

  const toggleColorMode = () => {
    setColorMode((currentMode) => (currentMode === "light" ? "dark" : "light"));
  };

  const addToCart = (product: Product) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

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

  const handleCheckout = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage("");

    if (cart.length === 0) {
      setErrorMessage("Agrega al menos un producto para enviar la solicitud.");
      return;
    }

    if (!buyerName.trim() || !buyerPhone.trim()) {
      setErrorMessage("Ingresa tu nombre y WhatsApp para coordinar el pedido.");
      return;
    }

    startTransition(async () => {
      const items = cart.map((item) => ({
        productId: item.product.id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
      }));

      const merchantPhone = store.whatsappPhone || "51999999999";
      const result = await createOrderAction(
        store.slug,
        store.name,
        buyerName,
        buyerPhone,
        items,
        cartTotal,
        merchantPhone
      );

      if (result.success && result.whatsappUrl) {
        setCart([]);
        window.localStorage.removeItem(getCartStorageKey(store.slug));
        window.location.href = result.whatsappUrl;
        return;
      }

      setErrorMessage(result.message || "No se pudo preparar la solicitud.");
    });
  };

  return (
    <main
      className={`min-h-screen bg-background px-4 py-8 text-foreground antialiased sm:px-6 ${colorMode === "dark" ? "dark" : "light"}`}
      style={
        {
          "--background": catalogColors.background,
          "--foreground": catalogColors.foreground,
          "--surface": catalogColors.surface,
          "--border-color": catalogColors.border,
          "--primary": catalogColors.primary,
          "--secondary": catalogColors.secondary,
        } as React.CSSProperties
      }
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 border-b border-border-accent pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href={`/${store.slug}`}
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-secondary-text transition-colors hover:text-primary-text"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Keep browsing catalog
            </Link>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-accent-teal">
              Carrito de compra
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-primary-text sm:text-4xl">
              Review your selection
            </h1>
            <p className="mt-1 text-sm font-semibold text-secondary-text">
              Puedes abrir cada producto, ajustar cantidades y volver sin perder tu carrito.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleColorMode}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-accent bg-surface text-secondary-text transition-colors hover:text-primary-text"
              title={colorMode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              aria-label={colorMode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            >
              {colorMode === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-400" />}
            </button>
            <div className="rounded-xl border border-border-accent bg-surface px-4 py-3 text-sm font-extrabold text-primary-text shadow-xs">
              {cartItemCount} producto{cartItemCount === 1 ? "" : "s"} · S/ {cartTotal.toFixed(2)}
            </div>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-accent bg-surface/50 px-6 py-16 text-center">
            <ShoppingCart className="mx-auto h-10 w-10 text-secondary-text/40" />
            <h2 className="mt-4 text-lg font-extrabold text-primary-text">
              Your cart is empty
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm font-semibold text-secondary-text">
              Add products from the catalog to prepare a WhatsApp request.
            </p>
            <Link
              href={`/${store.slug}`}
              className="mt-5 inline-flex rounded-xl bg-primary-text px-5 py-3 text-sm font-extrabold text-background transition-opacity hover:opacity-90"
            >
              Go to catalog
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
            <section className="space-y-3">
              {cart.map((item) => (
                <article
                  key={item.product.id}
                  className="grid grid-cols-[88px_1fr] gap-4 rounded-xl border border-border-accent bg-surface p-3 shadow-xs sm:grid-cols-[112px_1fr_auto] sm:items-center"
                >
                  <Link
                    href={`/${store.slug}/${item.product.id}`}
                    className="h-24 overflow-hidden rounded-lg bg-background sm:h-28"
                  >
                    {item.product.imageUrl ? (
                      <img
                        src={item.product.imageUrl.split(",")[0].trim()}
                        alt={item.product.title}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-bold text-secondary-text">
                        Sin imagen
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0">
                    <p className="text-[9px] font-extrabold uppercase tracking-widest text-accent-teal">
                      {item.product.category || "General"}
                    </p>
                    <Link href={`/${store.slug}/${item.product.id}`}>
                      <h2 className="mt-1 line-clamp-2 text-sm font-extrabold text-primary-text hover:text-accent-teal sm:text-base">
                        {item.product.title}
                      </h2>
                    </Link>
                    <p className="mt-1 text-xs font-bold text-secondary-text">
                      S/ {item.product.price.toFixed(2)} c/u
                    </p>

                    <div className="mt-3 flex items-center gap-2 sm:hidden">
                      <QuantityControls
                        quantity={item.quantity}
                        onDecrease={() => removeFromCart(item.product.id, true)}
                        onIncrease={() => addToCart(item.product)}
                        onRemove={() => removeFromCart(item.product.id)}
                      />
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center justify-between border-t border-border-accent pt-3 sm:col-span-1 sm:flex-col sm:items-end sm:gap-3 sm:border-t-0 sm:pt-0">
                    <span className="text-base font-extrabold text-primary-text">
                      S/ {(item.product.price * item.quantity).toFixed(2)}
                    </span>
                    <div className="hidden sm:block">
                      <QuantityControls
                        quantity={item.quantity}
                        onDecrease={() => removeFromCart(item.product.id, true)}
                        onIncrease={() => addToCart(item.product)}
                        onRemove={() => removeFromCart(item.product.id)}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="rounded-xl border border-border-accent bg-surface p-5 shadow-xs lg:sticky lg:top-6">
              <h2 className="text-lg font-extrabold tracking-tight text-primary-text">
                Enviar solicitud
              </h2>
              <p className="mt-1 text-xs font-semibold text-secondary-text">
                WhatsApp will open with the order summary to coordinate with {store.name}.
              </p>

              <div className="my-5 space-y-2 border-y border-border-accent py-4 text-sm">
                <div className="flex justify-between font-bold text-secondary-text">
                  <span>Productos</span>
                  <span>{cartItemCount}</span>
                </div>
                <div className="flex justify-between text-xl font-extrabold text-primary-text">
                  <span>Total</span>
                  <span>S/ {cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <form onSubmit={handleCheckout} className="space-y-4">
                {errorMessage && (
                  <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs font-bold text-rose-500">
                    {errorMessage}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-widest text-secondary-text">
                    Nombre
                  </label>
                  <input
                    value={buyerName}
                    onChange={(event) => setBuyerName(event.target.value)}
                    placeholder="Tu nombre"
                    className="w-full rounded-lg border border-border-accent bg-background px-4 py-3 text-sm font-bold text-primary-text outline-none transition-colors placeholder:text-secondary-text/40 focus:border-accent-teal"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-widest text-secondary-text">
                    WhatsApp
                  </label>
                  <input
                    value={buyerPhone}
                    onChange={(event) => setBuyerPhone(event.target.value)}
                    placeholder="999888777"
                    className="w-full rounded-lg border border-border-accent bg-background px-4 py-3 text-sm font-bold text-primary-text outline-none transition-colors placeholder:text-secondary-text/40 focus:border-accent-teal"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-text px-5 py-3.5 text-sm font-extrabold text-background transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {isPending ? "Preparando..." : "Enviar por WhatsApp"}
                </button>
              </form>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function QuantityControls({
  quantity,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-lg border border-border-accent bg-background p-1">
        <button
          type="button"
          onClick={onDecrease}
          className="flex h-7 w-7 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-surface hover:text-primary-text"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-7 text-center text-xs font-extrabold text-primary-text">
          {quantity}
        </span>
        <button
          type="button"
          onClick={onIncrease}
          className="flex h-7 w-7 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-surface hover:text-primary-text"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-accent bg-background text-secondary-text transition-colors hover:border-rose-500/30 hover:bg-rose-500/5 hover:text-rose-500"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
