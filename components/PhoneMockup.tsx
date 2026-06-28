"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface PhoneMockupProps {
  children?: React.ReactNode;
  accentColor?: string;
  animate?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "w-[220px] h-[440px] rounded-[28px] border-[6px]",
  md: "w-[280px] h-[560px] rounded-[34px] border-[7px]",
  lg: "w-[320px] h-[640px] rounded-[38px] border-[8px]",
};

const defaultCatalogContent = (accentColor: string) => (
  <>
    <div className="bg-slate-900/40 p-4 pt-7 border-b border-slate-800/60 text-center relative">
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-3 bg-slate-800 rounded-full" />
      <div className="w-10 h-10 rounded-full border border-slate-700 bg-slate-950 overflow-hidden mx-auto mb-2 flex items-center justify-center">
        <span className="text-slate-600 text-sm">🛍️</span>
      </div>
      <h5 className="text-[10px] font-bold text-white truncate">Tu Tienda</h5>
      <p className="text-[8px] text-slate-500 mt-0.5">¡Bienvenidos a nuestro catálogo!</p>
    </div>

    <div className="p-3 overflow-hidden flex-1 flex flex-col">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {["Todos", "Café", "Postres", "Bebidas"].map((cat, i) => (
          <span
            key={cat}
            className={`px-2 py-0.5 rounded-full text-[7px] font-bold border whitespace-nowrap phone-cat-pill ${
              i === 0
                ? "border-transparent text-white"
                : "bg-slate-900 border-slate-800 text-slate-500"
            }`}
            style={i === 0 ? { backgroundColor: accentColor } : undefined}
          >
            {cat}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 flex-1 content-start phone-product-grid">
        {[
          { name: "Café Premium", price: "S/ 28.50", emoji: "☕" },
          { name: "Cheesecake", price: "S/ 15.00", emoji: "🍰" },
          { name: "Té Matcha", price: "S/ 12.00", emoji: "🍵" },
          { name: "Brownie", price: "S/ 8.50", emoji: "🍫" },
        ].map((product, i) => (
          <div
            key={i}
            className="phone-product-card bg-slate-900/60 border border-slate-800/60 rounded-lg overflow-hidden"
          >
            <div className="h-16 bg-slate-950 flex items-center justify-center">
              <span className="text-xl phone-product-emoji">{product.emoji}</span>
            </div>
            <div className="p-1.5 space-y-1">
              <p className="text-[8px] font-bold text-white truncate phone-product-name">
                {product.name}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-black text-white phone-product-price">
                  {product.price}
                </span>
                <button
                  className="px-1.5 py-0.5 rounded text-[6px] font-bold text-white phone-add-btn"
                  style={{ backgroundColor: accentColor }}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="p-2.5 border-t border-slate-800/60 bg-slate-900/30 flex items-center justify-between">
      <span className="text-[7px] text-slate-600">toquelink.app/tu-tienda</span>
      <div
        className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[8px] font-bold shadow-lg phone-cart-dot"
        style={{ backgroundColor: accentColor }}
      >
        2
      </div>
    </div>
  </>
);

export default function PhoneMockup({
  children,
  accentColor = "#14b8a6",
  animate = false,
  className = "",
  size = "md",
}: PhoneMockupProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!animate) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    const phone = containerRef.current?.querySelector(".phone-frame");
    if (!phone) return;

    const pills = phone.querySelectorAll(".phone-cat-pill");
    const products = phone.querySelectorAll(".phone-product-card");
    const cartDot = phone.querySelector(".phone-cart-dot");

    gsap.set(phone, { y: 40, opacity: 0, rotateX: 8 });
    gsap.set(pills, { opacity: 0, x: -10 });
    gsap.set(products, { opacity: 0, y: 20, scale: 0.9 });
    if (cartDot) {
      gsap.set(cartDot, { scale: 0 });
    }

    tl.to(phone, {
      y: 0,
      opacity: 1,
      rotateX: 0,
      duration: 0.8,
      ease: "power3.out",
    })
      .to(
        pills,
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.06, ease: "power2.out" },
        "-=0.3"
      )
      .to(
        products,
        { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.08, ease: "back.out(1.4)" },
        "-=0.1"
      )
    if (cartDot) {
      tl.to(
        cartDot,
        { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" },
        "-=0.1"
      );
    }
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div
        className={`phone-frame ${sizeMap[size]} border-slate-700 bg-slate-950 shadow-2xl relative overflow-hidden flex flex-col`}
        style={{ perspective: "1200px" }}
      >
        {children || defaultCatalogContent(accentColor)}
      </div>

      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[60%] h-8 bg-accent-teal/10 rounded-full blur-xl pointer-events-none" />
    </div>
  );
}
