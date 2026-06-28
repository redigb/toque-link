"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const heroImages = {
  main: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=1800&q=85",
  leftTop: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
  leftBottom: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
  rightTop: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=80",
  rightBottom: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
};

const productCards = [
  { name: "Café de origen", price: "S/ 24", image: heroImages.leftTop },
  { name: "Box brunch", price: "S/ 42", image: heroImages.rightTop },
  { name: "Despensa local", price: "S/ 18", image: heroImages.leftBottom },
];

function SideImage({ src, label }: { src: string; label: string }) {
  return (
    <div className="relative flex-1 overflow-hidden rounded-[1.75rem] bg-slate-900 will-change-transform">
      <div
        role="img"
        aria-label={label}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${src})` }}
      />
      <div className="absolute inset-0 bg-slate-950/10" />
    </div>
  );
}

function CatalogOverlay() {
  return (
    <div
      id="catalog-overlay"
      className="pointer-events-none absolute bottom-6 left-6 right-6 z-20 grid gap-4 opacity-0 md:grid-cols-[1fr_260px] md:items-end lg:bottom-8 lg:left-8 lg:right-8"
    >
      <div className="max-w-lg rounded-[2rem] border border-white/15 bg-white/12 p-5 text-white shadow-2xl backdrop-blur-xl md:p-6">
        <p className="text-sm font-black uppercase tracking-[0.14em] text-accent-teal">
          Catálogo vivo
        </p>
        <h2 className="mt-3 text-3xl font-black leading-[0.95] tracking-[-0.055em] md:text-5xl">
          De producto a vitrina memorable.
        </h2>
        <p className="mt-4 max-w-md text-base font-semibold leading-relaxed text-white/75">
          Diseño, productos e intención de compra en un link que se ve bien desde el primer toque.
        </p>
      </div>
      <div className="hidden rounded-[1.75rem] border border-white/15 bg-[#faf9f6] p-3 shadow-2xl md:block">
        <div className="mb-3 rounded-[1.35rem] bg-slate-950 p-4 text-white">
          <p className="text-xs font-black uppercase tracking-[0.12em] text-white/50">miel-arena</p>
          <p className="mt-1 text-xl font-black tracking-[-0.04em]">Productos destacados</p>
        </div>
        <div className="grid gap-2.5">
          {productCards.map((product) => (
            <div key={product.name} className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-sm">
              <div
                role="img"
                aria-label={product.name}
                className="h-12 w-12 shrink-0 rounded-xl bg-cover bg-center"
                style={{ backgroundImage: `url(${product.image})` }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black text-slate-950">{product.name}</p>
                <p className="text-xs font-bold text-slate-500">Listo para pedir</p>
              </div>
              <p className="text-sm font-black text-slate-950">{product.price}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function EditorialHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      /* 1. Entry animation: letters fly up on load */
      gsap.fromTo(
        ".letter-span",
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.9,
          stagger: 0.04,
          ease: "power3.out",
          delay: 0.15,
        }
      );

      /* 2. Scroll animation — desktop only (md+) */
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const SIDE_W = 22;
        const GAP = 24; // Aumentado para mayor separación visual

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=250%",
            pin: stickyRef.current,
            scrub: 1.2,
            pinSpacing: true,
          },
        });

        tl.to(heroTextRef.current, { autoAlpha: 0, y: -24, ease: "power2.in" }, 0);
        tl.to(headingRef.current, { autoAlpha: 0, y: 20, ease: "power2.in" }, 0);

        // El centro se encoge en sincronía perfecta
        tl.fromTo(
          centerRef.current,
          { top: 0, left: 0, right: 0, bottom: 0, borderRadius: "0px" },
          {
            left: `calc(${SIDE_W}% + ${GAP * 2}px)`,
            right: `calc(${SIDE_W}% + ${GAP * 2}px)`,
            top: `${GAP * 1.5}px`,
            bottom: `${GAP * 3.5}px`,
            borderRadius: "32px",
            ease: "power2.inOut",
          },
          0.05
        );

        // Las columnas laterales entran con el mismo ease y tiempo que el centro para evitar superposición
        tl.fromTo(
          leftColRef.current,
          { xPercent: -120, autoAlpha: 0 },
          { xPercent: 0, autoAlpha: 1, ease: "power2.inOut" },
          0.05
        );
        tl.fromTo(
          rightColRef.current,
          { xPercent: 120, autoAlpha: 0 },
          { xPercent: 0, autoAlpha: 1, ease: "power2.inOut" },
          0.05
        );

        tl.fromTo(
          "#catalog-overlay",
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, ease: "power2.out" },
          0.65
        );

        // cleanup on matchMedia exit
        return () => tl.kill();
      });
    },
    { scope: sectionRef }
  );

  return (
    <>
      <section ref={sectionRef} className="relative bg-background">
        <div ref={stickyRef} className="h-screen overflow-hidden">
          {/*
           * Absolute-positioned layout:
           * – Center starts inset-0 (no gaps, no borders)
           * – Left / Right columns sit off-screen (translateX ±100%)
           * – GSAP shrinks the center inward and slides the columns in
           */}
          <div className="relative h-full w-full">

            {/* LEFT column — absolute, hidden on mobile, off-screen on desktop */}
            <div
              ref={leftColRef}
              className="absolute bottom-20 left-6 top-6 hidden w-[22%] flex-col gap-6 will-change-transform md:flex"
              style={{ opacity: 0 }}
            >
              <SideImage src={heroImages.leftTop} label="Café de especialidad" />
              <SideImage src={heroImages.leftBottom} label="Productos de tienda local" />
            </div>

            {/* CENTER — fills the full viewport, GSAP shrinks it inward */}
            <div
              ref={centerRef}
              className="absolute overflow-hidden bg-slate-950 will-change-transform"
              style={{ inset: 0 }}
            >
              <div
                role="img"
                aria-label="Comercio preparando su catálogo digital"
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${heroImages.main})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-slate-950/20" />

              <div
                ref={heroTextRef}
                className="absolute left-5 top-20 z-20 max-w-[260px] text-white sm:max-w-sm md:left-8 md:top-28"
              >
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/70 sm:text-sm">
                  Diseño para vender mejor
                </p>
                <p className="mt-2 text-xl font-black leading-[1.05] tracking-[-0.04em] sm:mt-4 sm:text-2xl md:text-4xl">
                  Un catálogo que se siente como una marca, no como una plantilla.
                </p>
              </div>

              <div
                ref={headingRef}
                className="absolute inset-x-0 bottom-0 flex items-end overflow-hidden px-4 pb-8 sm:px-6 sm:pb-14"
              >
                <h1 className="w-full whitespace-nowrap font-black leading-none tracking-[-0.07em] text-white"
                    style={{ fontSize: 'clamp(2.4rem, 13vw, 9vw)' }}>
                  {"TOQUELINK".split("").map((letter, index) => (
                    <span key={`${letter}-${index}`} className="letter-span inline-block opacity-0">
                      {letter}
                    </span>
                  ))}
                </h1>
              </div>

              <CatalogOverlay />
            </div>

            {/* RIGHT column — absolute, hidden on mobile, off-screen on desktop */}
            <div
              ref={rightColRef}
              className="absolute bottom-20 right-6 top-6 hidden w-[22%] flex-col gap-6 will-change-transform md:flex"
              style={{ opacity: 0 }}
            >
              <SideImage src={heroImages.rightTop} label="Comida preparada para vitrina digital" />
              <SideImage src={heroImages.rightBottom} label="Tienda con productos listos para publicar" />
            </div>

          </div>
        </div>
      </section>

      <div className="relative z-10 bg-background px-5 pb-24 pt-20 text-center sm:px-8 md:pb-32 lg:pb-40">
        <p className="mx-auto max-w-4xl text-3xl font-black leading-tight tracking-[-0.045em] text-primary-text sm:text-5xl lg:text-6xl">
          Catálogos visuales para marcas pequeñas que necesitan verse grandes desde el primer link.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/login?tab=register"
            className="rounded-full bg-primary-text px-7 py-4 text-sm font-black text-background hover:opacity-90"
          >
            Crear catálogo
          </Link>
          <Link
            href="/demo"
            className="rounded-full border border-border-accent bg-surface px-7 py-4 text-sm font-black text-primary-text hover:bg-border-accent/60"
          >
            Ver demo
          </Link>
        </div>
      </div>
    </>
  );
}
