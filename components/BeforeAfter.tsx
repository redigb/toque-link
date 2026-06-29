"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AlertCircle, Check, Palette, Sparkles } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const genericItems = ["Product 1", "Product 2", "Product 3", "Product 4"];
const essenceItems = [
  { name: "Highland Honey", tone: "#f97316" },
  { name: "Single-Origin Coffee", tone: "#14b8a6" },
  { name: "Earth Ceramics", tone: "#8b5cf6" },
];

export default function BeforeAfter() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const generic = sectionRef.current?.querySelector(".generic-panel");
    const essence = sectionRef.current?.querySelector(".essence-panel");
    const genericCards = sectionRef.current?.querySelectorAll(".generic-card");
    const essenceCards = sectionRef.current?.querySelectorAll(".essence-card");
    const divider = sectionRef.current?.querySelector(".vs-divider");

    if (!generic || !essence || !genericCards || !essenceCards || !divider) return;

    gsap.set(generic, { x: -50, opacity: 0 });
    gsap.set(essence, { x: 50, opacity: 0 });
    gsap.set(genericCards, { opacity: 0, y: 18 });
    gsap.set(essenceCards, { opacity: 0, y: 18, rotate: -2 });
    gsap.set(divider, { scale: 0, opacity: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    });

    tl.to(generic, { x: 0, opacity: 1, duration: 0.7, ease: "power3.out" })
      .to(essence, { x: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, "-=0.5")
      .to(divider, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)" }, "-=0.25")
      .to(genericCards, { opacity: 1, y: 0, duration: 0.25, stagger: 0.05, ease: "power2.out" }, "-=0.1")
      .to(essenceCards, { opacity: 1, y: 0, rotate: 0, duration: 0.35, stagger: 0.09, ease: "back.out(1.4)" }, "-=0.2");
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="py-32 lg:py-44 border-t border-border-accent/40 bg-surface/5 transition-colors duration-300">
      <div className="max-w-[92rem] mx-auto px-5 sm:px-8">
        <div className="text-center mb-20">
          <div className="text-xs sm:text-sm uppercase font-black tracking-[0.25em] text-accent-teal mb-5 select-none">
            Design / Differentiation
          </div>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-primary-text tracking-[-0.055em] leading-[0.95]">
            From a flat template<br />to a showcase with character
          </h2>
          <p className="text-secondary-text text-lg sm:text-xl max-w-3xl mx-auto mt-6 leading-relaxed">
            A catalog doesn't just list products. It organizes, presents, and communicates your brand's personality.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-6 items-stretch relative">
          <div className="generic-panel p-6 sm:p-8 rounded-card border border-border-accent bg-surface/20 relative overflow-hidden">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-secondary-text/10 flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-secondary-text" />
              </div>
              <div>
                <h3 className="text-lg font-black text-primary-text tracking-[-0.03em]">Generic Catalog</h3>
                <p className="text-xs text-secondary-text uppercase tracking-wider">Correct, but forgettable</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {genericItems.map((item, i) => (
                <div key={i} className="generic-card rounded-2xl border border-border-accent bg-background/60 overflow-hidden">
                  <div className="h-24 bg-border-accent/25" />
                  <div className="p-3 space-y-2">
                    <div className="h-2.5 w-3/4 rounded-full bg-secondary-text/20" />
                    <div className="h-2 w-1/2 rounded-full bg-secondary-text/15" />
                    <p className="text-[10px] text-secondary-text pt-1">{item}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-border-accent/40 flex items-center gap-2 text-secondary-text">
              <AlertCircle className="w-3.5 h-3.5" />
              <span className="text-xs font-black uppercase tracking-wider">Same grid, same tone, low visual memory</span>
            </div>
          </div>

          <div className="vs-divider hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-14 h-14 rounded-full bg-primary-text text-background font-black text-sm items-center justify-center shadow-xl">
            VS
          </div>
          <div className="vs-divider flex lg:hidden w-12 h-12 rounded-full bg-primary-text text-background font-black text-sm items-center justify-center mx-auto shadow-xl">
            VS
          </div>

          <div className="essence-panel p-6 sm:p-8 rounded-card border border-accent-teal/15 bg-accent-teal/[0.02] relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-60 h-60 bg-accent-teal/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-accent-teal/15 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-accent-teal" />
              </div>
              <div>
                <h3 className="text-lg font-black text-primary-text tracking-[-0.03em]">Catalog with Essence</h3>
                <p className="text-xs text-secondary-text uppercase tracking-wider">Visual system per brand</p>
              </div>
            </div>

            <div className="relative space-y-3">
              {essenceItems.map((item, i) => (
                <div
                  key={item.name}
                  className="essence-card rounded-2xl border bg-surface/60 backdrop-blur-sm p-4 flex items-center gap-4"
                  style={{ borderColor: `${item.tone}40` }}
                >
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${item.tone}18` }}>
                    <Palette className="w-5 h-5" style={{ color: item.tone }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-black text-primary-text tracking-tight">{item.name}</p>
                    <p className="text-xs text-secondary-text mt-1">Color, rhythm, shape, and CTA adapted to their style.</p>
                  </div>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.tone }} />
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-accent-teal/10 flex items-center gap-2 text-accent-teal">
              <Check className="w-3.5 h-3.5" />
              <span className="text-xs font-black uppercase tracking-wider">Each catalog communicates differently from the very first scroll</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
