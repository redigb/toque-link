"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Star } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Testimonial {
  name: string;
  business: string;
  quote: string;
  avatar: string;
  accentColor: string;
}

const testimonials: Testimonial[] = [
  {
    name: "María García",
    business: "Repostería Artesanal",
    quote: "Mi catálogo dejó de parecer una lista de productos. Ahora se siente como mi marca: cálida, artesanal y fácil de explorar desde el celular.",
    avatar: "🧁",
    accentColor: "#f97316",
  },
  {
    name: "Carlos Mendoza",
    business: "Café & Fuego",
    quote: "Necesitaba algo más flexible que una tienda completa. ToqueLink me dio una vitrina limpia que puedo conectar a reservas, contacto o campañas.",
    avatar: "☕",
    accentColor: "#14b8a6",
  },
  {
    name: "Lucía Ramírez",
    business: "Joyería Hecho a Mano",
    quote: "Cada colección tiene un tono distinto. Poder cambiar acentos, formas y mensaje hizo que el catálogo se sintiera vivo, no genérico.",
    avatar: "💎",
    accentColor: "#8b5cf6",
  },
];

export default function SocialProof() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const cards = sectionRef.current?.querySelectorAll(".testimonial-card");
    if (!cards?.length) return;

    gsap.set(cards, { y: 40, opacity: 0 });

    ScrollTrigger.batch(cards, {
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.12,
          ease: "power3.out",
        });
      },
      start: "top 88%",
      once: true,
    });
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="py-28 lg:py-40 border-t border-border-accent/40 bg-surface/5 transition-colors duration-300">
      <div className="max-w-[92rem] mx-auto px-5 sm:px-8">
        <div className="text-center mb-16">
          <div className="text-xs sm:text-sm uppercase font-black tracking-[0.25em] text-accent-teal mb-5 select-none">
            Marcas Pequeñas / Identidad
          </div>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-primary-text tracking-[-0.055em] leading-[0.95]">
            Catálogos que se sienten propios
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="testimonial-card p-6 lg:p-8 rounded-card bg-surface/30 border border-border-accent backdrop-blur-sm flex flex-col gap-5 hover:border-accent-teal/30 transition-colors duration-300"
            >
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="w-3.5 h-3.5 fill-accent-teal text-accent-teal" />
                ))}
              </div>

              <p className="text-lg sm:text-xl text-primary-text leading-relaxed font-semibold flex-1 tracking-[-0.025em]">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="flex items-center gap-3 pt-4 border-t border-border-accent/40">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                  style={{ backgroundColor: `${t.accentColor}15`, border: `1px solid ${t.accentColor}30` }}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-black text-primary-text">{t.name}</p>
                  <p className="text-xs text-secondary-text">{t.business}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
