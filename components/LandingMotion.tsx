"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function LandingMotion() {
  const progressRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const progress = progressRef.current;
    const cursor = cursorRef.current;
    if (!progress || !cursor) return;

    gsap.set(progress, { scaleX: 0, transformOrigin: "left center" });
    gsap.set(cursor, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    const scrollTrigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        gsap.to(progress, {
          scaleX: self.progress,
          duration: 0.18,
          ease: "power2.out",
          overwrite: true,
        });
      },
    });

    const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });

    const onMove = (event: MouseEvent) => {
      xTo(event.clientX);
      yTo(event.clientY);
      gsap.to(cursor, { autoAlpha: 1, duration: 0.2, overwrite: true });
    };

    const onLeave = () => {
      gsap.to(cursor, { autoAlpha: 0, duration: 0.2, overwrite: true });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh, { once: true });
    const refreshTimer = window.setTimeout(refresh, 350);
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      window.clearTimeout(refreshTimer);
      scrollTrigger.kill();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("load", refresh);
    };
  });

  return (
    <>
      <div className="fixed left-0 top-0 z-[80] h-[3px] w-full bg-transparent pointer-events-none">
        <div ref={progressRef} className="h-full w-full bg-accent-teal" />
      </div>
      <div
        ref={cursorRef}
        className="fixed left-0 top-0 z-[70] hidden lg:block w-14 h-14 rounded-full border border-accent-teal/35 bg-accent-teal/5 backdrop-blur-sm pointer-events-none mix-blend-difference"
      />
    </>
  );
}
