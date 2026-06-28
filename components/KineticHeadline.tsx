"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

gsap.registerPlugin(useGSAP);

interface KineticHeadlineProps {
  lines: string[];
  className?: string;
}

export default function KineticHeadline({ lines, className = "" }: KineticHeadlineProps) {
  const rootRef = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    const words = rootRef.current?.querySelectorAll(".kinetic-word");
    const accents = rootRef.current?.querySelectorAll(".kinetic-accent");
    if (!words?.length) return;

    gsap.set(words, {
      yPercent: 115,
      rotate: 3,
      autoAlpha: 0,
      transformOrigin: "left bottom",
    });

    const tl = gsap.timeline({ defaults: { ease: "power4.out" } })
      .to(words, {
        yPercent: 0,
        rotate: 0,
        autoAlpha: 1,
        duration: 1.05,
        stagger: 0.075,
      });

    if (accents?.length) {
      tl.fromTo(
        accents,
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.75, stagger: 0.12 },
        "-=0.45"
      );
    }
  }, { scope: rootRef });

  return (
    <h1 ref={rootRef} className={className}>
      {lines.map((line, lineIndex) => (
        <span key={line} className="block overflow-hidden pb-[0.04em]">
          {line.split(" ").map((word, wordIndex) => {
            const isAccent = lineIndex === 1 && wordIndex >= Math.max(0, line.split(" ").length - 2);
            return (
              <span key={`${word}-${wordIndex}`} className="inline-block overflow-hidden align-bottom mr-[0.18em] last:mr-0">
                <span className="kinetic-word relative inline-block">
                  {word}
                  {isAccent && (
                    <span className="kinetic-accent absolute left-0 -bottom-[0.04em] h-[0.08em] w-full rounded-full bg-accent-teal/70" />
                  )}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
