"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function CatalogStack() {
  const containerRef = useRef<HTMLDivElement>(null);
  const card1Ref = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const container = containerRef.current;
    const card1 = card1Ref.current;
    const card2 = card2Ref.current;
    const card3 = card3Ref.current;
    if (!container || !card1 || !card2 || !card3) return;

    // Inicializar todas las tarjetas agrupadas a la derecha (fuera de pantalla)
    // Agregamos willChange: "transform" para promover a capa de GPU y evitar repaint lag
    gsap.set([card1, card2, card3], {
      xPercent: 130,
      yPercent: 0,
      x: 0,
      y: 0,
      rotation: 15,
      scale: 0.9,
      opacity: 1,
      willChange: "transform",
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: "top 8%",
        end: "+=950",
        pin: true,
        scrub: 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      }
    });

    // Animación paralela: se desplazan al centro y se abren en abanico elíptico
    tl.to(card1, {
      xPercent: 0,
      x: -280,                 // Se despliega a la izquierda
      y: 35,                   // Arco de elipse (hacia abajo)
      rotation: -8,            // Rotación elíptica izquierda
      scale: 0.95,
      duration: 1,
      ease: "none"
    });

    tl.to(card2, {
      xPercent: 0,
      x: 0,                    // Se queda al centro
      y: -25,                  // Arco de elipse (hacia arriba)
      rotation: 0,             // Recta al centro
      scale: 1.0,
      duration: 1,
      ease: "none"
    }, "<");                   // Se ejecuta en paralelo

    tl.to(card3, {
      xPercent: 0,
      x: 280,                  // Se despliega a la derecha
      y: 35,                   // Arco de elipse (hacia abajo)
      rotation: 8,             // Rotación elíptica derecha
      scale: 0.95,
      duration: 1,
      ease: "none"
    }, "<");                   // Se ejecuta en paralelo
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-background py-16 transition-colors duration-300">
      
      {/* Texto de Cabecera del Stack */}
      <div className="absolute top-12 z-20 text-center px-6">
        <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-accent-teal mb-3 block select-none">
          Personalización Infinita / Identidad
        </span>
        <h2 className="text-3xl sm:text-5xl font-black text-primary-text tracking-[-0.04em]">
          Cada catálogo tiene su propia esencia
        </h2>
      </div>

      {/* Contenedor del Stack de Tarjetas */}
      <div className="relative w-full max-w-4xl h-[450px] sm:h-[520px] px-6 mt-16 flex items-center justify-center">
        
        {/* Tarjeta 1: Minimalist Tech */}
        <div 
          ref={card1Ref}
          className="absolute w-full max-w-2xl h-[390px] sm:h-[460px] bg-slate-900 border border-slate-800 rounded-card p-6 sm:p-8 text-white flex flex-col justify-between shadow-2xl origin-center overflow-hidden"
        >
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">TECH / EQUIPAMIENTO</span>
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400 animate-pulse"></span>
            </div>
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tighter">CORE GEARS</h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">Herramientas premium para setups precisos.</p>
              </div>
              <span className="hidden sm:inline text-[10px] text-slate-500 font-bold border border-slate-700 px-2 py-1">12 ITEMS</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-slate-800 bg-black/30 p-3 flex flex-col gap-3">
                <div className="h-20 bg-slate-950 border border-slate-800 flex items-center justify-center text-3xl">⌨</div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold">Accesorios</p>
                  <h4 className="text-sm font-bold truncate">Teclado Low-Pro</h4>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">S/ 219</span>
                  <button className="text-[10px] font-bold bg-white text-black px-2 py-1">Ver</button>
                </div>
              </div>
              <div className="border border-slate-800 bg-black/30 p-3 flex flex-col gap-3">
                <div className="h-20 bg-slate-950 border border-slate-800 flex items-center justify-center text-3xl">◈</div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold">Audio</p>
                  <h4 className="text-sm font-bold truncate">DAC Pocket X</h4>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">S/ 149</span>
                  <button className="text-[10px] font-bold bg-white text-black px-2 py-1">Ver</button>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500">ToqueLink / Minimalist Edition</span>
            <button className="px-5 py-2.5 bg-white text-black font-semibold text-xs rounded-none border border-black hover:bg-slate-200 transition-colors">
              Explorar Catálogo
            </button>
          </div>
        </div>

        {/* Tarjeta 2: Boho & Artisan */}
        <div 
          ref={card2Ref}
          className="absolute w-full max-w-2xl h-[390px] sm:h-[460px] bg-stone-100 border border-stone-200 rounded-card p-6 sm:p-8 text-stone-900 flex flex-col justify-between shadow-2xl origin-center overflow-hidden"
        >
          <div>
            <div className="flex items-center justify-between border-b border-stone-200 pb-4 mb-5">
              <span className="text-[10px] uppercase tracking-widest text-stone-500 font-bold">BOHO / PANADERIA</span>
              <span className="w-2.5 h-2.5 rounded-full bg-orange-700 opacity-60"></span>
            </div>
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold tracking-tight text-orange-950">Miel & Arena</h3>
                <p className="text-stone-600 text-xs sm:text-sm mt-1">Pan dulce, café lento y productos de estación.</p>
              </div>
              <span className="hidden sm:inline text-[10px] text-orange-950/60 border border-orange-950/10 px-2 py-1 rounded-full">Hecho hoy</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm">
                <div className="h-20 bg-orange-100 flex items-center justify-center text-4xl">🥐</div>
                <div className="p-3">
                  <p className="text-[10px] text-orange-800 font-bold uppercase">Horneados</p>
                  <h4 className="text-base font-bold text-orange-950 truncate">Croissant Miel</h4>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-black">S/ 9.50</span>
                    <button className="text-[10px] bg-orange-950 text-stone-100 px-3 py-1 rounded-full">Elegir</button>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm">
                <div className="h-20 bg-amber-100 flex items-center justify-center text-4xl">☕</div>
                <div className="p-3">
                  <p className="text-[10px] text-orange-800 font-bold uppercase">Bebidas</p>
                  <h4 className="text-base font-bold text-orange-950 truncate">Latte Canela</h4>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-black">S/ 12</span>
                    <button className="text-[10px] bg-orange-950 text-stone-100 px-3 py-1 rounded-full">Elegir</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-sans text-stone-500">ToqueLink / Boho Edition</span>
            <button className="px-5 py-2.5 bg-orange-950 text-stone-100 font-semibold text-xs rounded-lg hover:bg-orange-900 transition-colors">
              Ver Colección
            </button>
          </div>
        </div>

        {/* Tarjeta 3: Streetwear Neon */}
        <div 
          ref={card3Ref}
          className="absolute w-full max-w-2xl h-[390px] sm:h-[460px] bg-zinc-950 border border-zinc-800 rounded-card p-6 sm:p-8 text-white flex flex-col justify-between shadow-2xl origin-center overflow-hidden"
        >
          <div>
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-5">
              <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 font-sans">STREET / URBAN EDITION</span>
              <span className="w-2.5 h-2.5 rounded-full bg-lime-400"></span>
            </div>
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-lime-400 uppercase">HYPER BEAST</h3>
                <p className="text-zinc-400 text-xs sm:text-sm mt-1">Drops limitados, tallas visibles y energía urbana.</p>
              </div>
              <span className="hidden sm:inline text-[10px] bg-lime-400 text-zinc-950 font-black px-2 py-1 rounded-full">DROP 02</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[26px] bg-zinc-900 border border-zinc-800 overflow-hidden">
                <div className="h-20 bg-gradient-to-br from-lime-400/20 to-zinc-950 flex items-center justify-center text-4xl">👟</div>
                <div className="p-3">
                  <p className="text-[10px] text-lime-400 font-black uppercase tracking-wider">Sneakers</p>
                  <h4 className="text-sm font-black uppercase truncate">Volt Runner</h4>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-black">S/ 329</span>
                    <button className="text-[10px] bg-lime-400 text-zinc-950 px-3 py-1 rounded-full font-black">Ver</button>
                  </div>
                </div>
              </div>
              <div className="rounded-[26px] bg-zinc-900 border border-zinc-800 overflow-hidden">
                <div className="h-20 bg-gradient-to-br from-fuchsia-500/20 to-zinc-950 flex items-center justify-center text-4xl">🧢</div>
                <div className="p-3">
                  <p className="text-[10px] text-lime-400 font-black uppercase tracking-wider">Caps</p>
                  <h4 className="text-sm font-black uppercase truncate">Acid Logo Cap</h4>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-black">S/ 89</span>
                    <button className="text-[10px] bg-lime-400 text-zinc-950 px-3 py-1 rounded-full font-black">Ver</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-600">ToqueLink / Neon Edition</span>
            <button className="px-5 py-2.5 bg-lime-400 text-zinc-950 font-bold text-xs rounded-full hover:bg-lime-300 transition-colors uppercase">
              Ver Catálogo
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
