"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  label: string;
  sublabel?: string;
  duration?: number;
  className?: string;
}

export default function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
  label,
  sublabel,
  duration = 2,
  className = "",
}: AnimatedCounterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const countRef = useRef({ val: 0 });
  const [display, setDisplay] = useState(`${prefix}0${suffix}`);

  useGSAP(() => {
    const el = containerRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => {
        gsap.to(countRef.current, {
          val: target,
          duration,
          ease: "power2.out",
          onUpdate: () => {
            const current = Math.round(countRef.current.val);
            const formatted = target >= 100
              ? current.toLocaleString()
              : current % 1 === 0
                ? current.toString()
                : current.toFixed(1);
            setDisplay(`${prefix}${formatted}${suffix}`);
          },
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className={`flex flex-col items-center text-center ${className}`}>
      <span className="text-4xl sm:text-5xl lg:text-6xl font-black text-accent-teal tracking-tighter leading-none">
        {display}
      </span>
      <span className="text-sm sm:text-base font-bold text-primary-text mt-2 tracking-tight">
        {label}
      </span>
      {sublabel && (
        <span className="text-xs text-secondary-text mt-1 max-w-[200px] leading-relaxed">
          {sublabel}
        </span>
      )}
    </div>
  );
}
