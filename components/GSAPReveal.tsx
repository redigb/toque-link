"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface GSAPRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  xOffset?: number;
  stagger?: number;
  scaleFrom?: number;
  rotationFrom?: number;
  className?: string;
  animateChildren?: boolean;
  triggerScroll?: boolean;
  scrub?: boolean | number;
  start?: string;
  end?: string;
}

export default function GSAPReveal({
  children,
  delay = 0,
  duration = 0.95,
  yOffset = 46,
  xOffset = 0,
  stagger = 0.1,
  scaleFrom = 1,
  rotationFrom = 0,
  className = "",
  animateChildren = false,
  triggerScroll = false,
  scrub = false,
  start = "top 85%",
  end = "top 50%",
}: GSAPRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = containerRef.current;
    if (!el) return;

    const targets = animateChildren ? Array.from(el.children) : [el];

    gsap.set(targets, {
      autoAlpha: 0,
      y: yOffset,
      x: xOffset,
      scale: scaleFrom,
      rotation: rotationFrom,
      filter: scrub ? "none" : "blur(10px)",
      willChange: "transform, opacity, filter",
    });

    const revealVars = {
      autoAlpha: 1,
      y: 0,
      x: 0,
      scale: 1,
      rotation: 0,
      filter: "blur(0px)",
      duration,
      ease: scrub ? "none" : "power4.out",
      stagger: animateChildren ? stagger : 0,
      delay,
    };

    if (triggerScroll || scrub) {
      gsap.to(targets, {
        ...revealVars,
        scrollTrigger: {
          trigger: el,
          start,
          end,
          scrub,
          invalidateOnRefresh: true,
          toggleActions: scrub ? undefined : "play none none reverse",
        },
        onComplete: scrub
          ? undefined
          : () => {
              gsap.set(targets, { clearProps: "willChange,filter" });
            },
      });
    } else {
      const tween = gsap.to(targets, {
        ...revealVars,
        paused: true,
        onComplete: () => {
          gsap.set(targets, { clearProps: "willChange,filter" });
        },
      });

      ScrollTrigger.create({
        trigger: el,
        start,
        invalidateOnRefresh: true,
        onEnter: () => tween.play(),
        onEnterBack: () => tween.play(),
        onLeaveBack: () => tween.reverse(),
      });
    }
  }, {
    scope: containerRef,
    dependencies: [
      delay,
      duration,
      yOffset,
      xOffset,
      stagger,
      scaleFrom,
      rotationFrom,
      animateChildren,
      triggerScroll,
      scrub,
      start,
      end,
    ],
    revertOnUpdate: true,
  });

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ opacity: animateChildren ? 1 : 0 }}
    >
      {children}
    </div>
  );
}
