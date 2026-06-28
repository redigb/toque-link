"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import GSAPReveal from "@/components/GSAPReveal";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const gallery = [
  { title: "Cafe de especialidad", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85" },
  { title: "Moda independiente", image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=85" },
  { title: "Regalos y detalles", image: "https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1200&q=85" },
  { title: "Cosmetica natural", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85" },
  { title: "Comida lista", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=85" },
];

export default function HorizontalGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinnedRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const pinned = pinnedRef.current;
      const strip = stripRef.current;
      if (!pinned || !strip) return;

      // Animate the strip from its natural (x:0) position to the left
      // end value is computed on refresh so it handles resize correctly
      gsap.to(strip, {
        x: () => -(strip.scrollWidth - pinned.offsetWidth),
        ease: "none", // required — must be "none" for scrub to map 1:1 with scroll
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          // pin holds for exactly as many px as the strip needs to travel
          end: () => `+=${strip.scrollWidth - pinned.offsetWidth}`,
          pin: pinnedRef.current,
          scrub: 1,
          pinSpacing: true,
          invalidateOnRefresh: true, // recalculate on resize
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="bg-background">
      {/* Pinned viewport wrapper */}
      <div
        ref={pinnedRef}
        className="relative flex h-screen flex-col justify-center overflow-hidden"
      >
        {/* Heading — static, stays in place */}
        <GSAPReveal
          triggerScroll
          yOffset={36}
          duration={0.9}
          className="mb-10 px-5 sm:px-10 lg:px-16"
        >
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
              Galeria de usos
            </p>
            <h2 className="mt-4 max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-6xl lg:text-7xl">
              Un mismo link, muchas vitrinas posibles.
            </h2>
          </div>
        </GSAPReveal>

        {/* Horizontal strip — this is what GSAP slides left */}
        <div
          ref={stripRef}
          className="flex gap-5 px-5 sm:px-10 lg:px-16"
          style={{ width: "max-content" }}
        >
          {gallery.map((item, i) => (
            <article
              key={item.title}
              className="group relative h-[52vh] w-[78vw] flex-shrink-0 overflow-hidden rounded-[2.25rem] bg-slate-950 md:w-[52vw] lg:h-[56vh] lg:w-[40vw]"
              style={{ willChange: "transform" }}
            >
              <div
                role="img"
                aria-label={item.title}
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url(${item.image})` }}
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

              {/* Card number badge */}
              <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-black text-white backdrop-blur-md">
                {String(i + 1).padStart(2, "0")}
              </div>

              {/* Card label */}
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-sm font-black uppercase tracking-[0.14em] text-white/60">
                  Catalogo
                </p>
                <h3 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                  {item.title}
                </h3>
              </div>
            </article>
          ))}
        </div>

        {/* Scroll hint arrow */}
        <div className="absolute bottom-8 right-10 flex items-center gap-3 text-sm font-black uppercase tracking-[0.12em] text-secondary-text/50">
          <span>Desliza</span>
          <svg width="24" height="14" viewBox="0 0 24 14" fill="none" className="translate-y-px">
            <path d="M1 7h22M16 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </section>
  );
}
