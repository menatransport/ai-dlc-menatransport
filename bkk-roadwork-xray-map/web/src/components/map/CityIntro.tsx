"use client";

import { useState } from "react";

/* One-shot title over the map on page load: rises in, holds, fades out, then unmounts. */
export function CityIntro() {
  const [done, setDone] = useState(false);
  if (done) return null;

  return (
    <div
      aria-hidden="true"
      onAnimationEnd={(e) => e.target === e.currentTarget && setDone(true)}
      className="city-intro pointer-events-none absolute inset-0 z-[3]"
    >
      <div className="city-intro-veil absolute inset-0" />
      <div className="absolute inset-0 flex items-center justify-center desk:left-[calc(var(--lcol-w)+2rem)]">
        <div className="city-intro-glow absolute size-[38rem] max-w-full rounded-full" />
        <div className="relative flex flex-col items-center gap-3 px-4 text-center">
          <span className="city-intro-eyebrow font-mono text-[.72rem] font-semibold tracking-[.42em] text-[#1E3A5F]/70 uppercase">
            Bangkok Metropolis
          </span>
          <h1 className="city-intro-title m-0 text-[clamp(2.6rem,6.5vw,4.6rem)] leading-[1.15] font-bold text-[#14284A]">
            กรุงเทพมหานคร
          </h1>
          <span className="city-intro-rule h-px w-40 bg-gradient-to-r from-transparent via-[#1E3A5F]/55 to-transparent" />
          <span className="city-intro-sub text-[.85rem] font-medium tracking-[.08em] text-ink-3">
            50 เขต · 1,569 ตร.กม.
          </span>
        </div>
      </div>
    </div>
  );
}
