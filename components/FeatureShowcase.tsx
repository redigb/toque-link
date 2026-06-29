"use client";

import { useRef, useState, useEffect } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CloudUpload, Palette, ArrowRight, Check } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const accentPresets = ["#14b8a6", "#f97316", "#8b5cf6", "#ec4899", "#3b82f6"];

function GalleryShowcase() {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && progress === 0) {
          let frame = 0;
          const total = 60;
          const animate = () => {
            frame++;
            const p = Math.min(frame / total, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setProgress(Math.round(eased * 100));
            if (p < 1) {
              requestAnimationFrame(animate);
            } else {
              setIsDone(true);
            }
          };
          requestAnimationFrame(animate);
          observer.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
  }, [progress]);

  return (
    <div ref={barRef} className="flex flex-col gap-3">
      <div className="flex items-center gap-3 p-3 rounded-xl bg-surface/40 border border-border-accent/40">
        <CloudUpload className="w-5 h-5 text-accent-teal shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold text-primary-text truncate">brand-gallery.jpg</span>
            <span className="text-[10px] font-bold text-secondary-text">{progress}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-border-accent/40 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent-teal transition-[width] duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        {isDone && <Check className="w-4 h-4 text-accent-teal shrink-0" />}
      </div>
      <p className="text-[10px] text-secondary-text leading-relaxed">
        Images ready for a fast, clean, and consistent showcase on mobile.
      </p>
    </div>
  );
}

function PersonalizationShowcase() {
  const [active, setActive] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % accentPresets.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div ref={cardRef} className="flex flex-col gap-2.5 p-3 rounded-xl bg-surface/40 border border-border-accent/40">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-secondary-text uppercase tracking-wider">Accent color</span>
        </div>
        <div className="flex items-center gap-2">
          {accentPresets.map((color, i) => (
            <button
              key={color}
              onClick={() => setActive(i)}
              className={`w-5 h-5 rounded-full border-2 transition-all cursor-pointer ${
                i === active ? "scale-125 border-white/80 shadow-md" : "border-transparent hover:scale-110"
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <div className="mt-1 flex items-center gap-2">
          <div
            className="px-3 py-1.5 rounded-lg text-[10px] font-bold text-white transition-colors duration-500"
            style={{ backgroundColor: accentPresets[active] }}
          >
            Add to cart
          </div>
          <div
            className="w-4 h-4 rounded-full transition-colors duration-500"
            style={{ backgroundColor: accentPresets[active] }}
          />
        </div>
      </div>
      <p className="text-[10px] text-secondary-text leading-relaxed">
        Visual changes that feel instant and maintain brand coherence.
      </p>
    </div>
  );
}

function ChannelsShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const steps = el.querySelectorAll(".order-step");
          steps.forEach((step, i) => {
            (step as HTMLElement).style.transitionDelay = `${i * 0.2}s`;
            (step as HTMLElement).style.opacity = "1";
            (step as HTMLElement).style.transform = "translateY(0)";
          });
          observer.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
  }, []);

  return (
    <div ref={containerRef} className="flex flex-col gap-3">
      <div className="flex items-center gap-3 p-3 rounded-xl bg-surface/40 border border-border-accent/40">
        <div className="flex items-center gap-3 w-full">
          <div className="order-step flex flex-col items-center gap-1 opacity-0 translate-y-2 transition-all duration-500">
            <span className="text-lg">🔗</span>
            <span className="text-[8px] font-bold text-secondary-text uppercase">Link</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-secondary-text/40 shrink-0 order-step opacity-0 translate-y-2 transition-all duration-500" />
          <div className="order-step flex flex-col items-center gap-1 opacity-0 translate-y-2 transition-all duration-500">
            <Palette className="w-5 h-5 text-accent-teal" />
            <span className="text-[8px] font-bold text-secondary-text uppercase">Catalog</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-secondary-text/40 shrink-0 order-step opacity-0 translate-y-2 transition-all duration-500" />
          <div className="order-step flex flex-col items-center gap-1 opacity-0 translate-y-2 transition-all duration-500">
            <span className="text-lg">↗</span>
            <span className="text-[8px] font-bold text-secondary-text uppercase">Channel</span>
          </div>
        </div>
      </div>
      <p className="text-[10px] text-secondary-text leading-relaxed">
        The catalog organizes the experience. The destination can be contact, checkout, form, reservation, or social media.
      </p>
    </div>
  );
}

const features = [
  {
    label: "Visual / Fast load",
    icon: CloudUpload,
    title: "Optimized Visual Gallery",
    description: "Your products need to look great from the very first second. Clean images, clear cards, and an experience designed for mobile screens.",
    showcase: GalleryShowcase,
  },
  {
    label: "Style / Personalization",
    icon: Palette,
    title: "Multi-tenant Visual Identity",
    description: "Customize colors, card shapes, logos, and messages. The result feels like a showcase designed specifically for your brand.",
    showcase: PersonalizationShowcase,
  },
  {
    label: "Channels / Flexibility",
    icon: ArrowRight,
    title: "You Choose the Next Step",
    description: "The catalog doesn't lock you in. You can direct users to contact, external checkout, form, reservation, social media, or chat.",
    showcase: ChannelsShowcase,
  },
];

export default function FeatureShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const cards = sectionRef.current?.querySelectorAll(".feature-showcase-card");
    if (!cards?.length) return;

    gsap.set(cards, { y: 50, opacity: 0 });

    gsap.to(cards, {
      y: 0,
      opacity: 1,
      duration: 0.7,
      stagger: 0.15,
      ease: "power3.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    });
  }, { scope: sectionRef });

  return (
    <section id="features" className="border-t border-border-accent/40 bg-surface/10 py-36 lg:py-48 transition-colors duration-300">
      <div className="max-w-[92rem] mx-auto px-5 sm:px-8">
        <div className="text-center mb-20">
          <div className="text-xs sm:text-sm uppercase font-black tracking-[0.25em] text-accent-teal mb-5 select-none">
            Purpose / Experience
          </div>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-primary-text tracking-[-0.055em] leading-[0.95]">
            Designed for your business growth
          </h2>
          <p className="text-secondary-text text-lg sm:text-xl max-w-3xl mx-auto mt-6 leading-relaxed">
            Everything you need to build a clear, fast mobile showcase with its own visual identity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {features.map((f, i) => {
            const Icon = f.icon;
            const Showcase = f.showcase;
            return (
              <div
                key={i}
                className="feature-showcase-card p-6 lg:p-8 rounded-card bg-surface/30 border border-border-accent backdrop-blur-sm flex flex-col gap-6 hover:border-accent-teal/20 transition-colors duration-300 group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-secondary-text uppercase">
                    {f.label}
                  </span>
                  <Icon className="w-5 h-5 text-accent-teal group-hover:scale-110 transition-transform" />
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-black text-primary-text mb-3 tracking-[-0.04em]">{f.title}</h3>
                  <p className="text-secondary-text text-base sm:text-lg leading-relaxed">{f.description}</p>
                </div>

                <div className="mt-auto pt-4 border-t border-border-accent/40">
                  <Showcase />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
