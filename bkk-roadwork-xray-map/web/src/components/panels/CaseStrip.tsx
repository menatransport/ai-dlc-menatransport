"use client";

import { RISK_C, loc, summary } from "@/lib/cases";
import { useApp, useT, useView } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CaseStrip() {
  const t = useT();
  const pickCard = useApp((s) => s.pickCard);
  const th = useApp((s) => s.lang) === "th";
  const { visible: vis0, selId, showPop } = useView();
  const visible = vis0.map((c) => loc(c, th));

  return (
    <section
      id="case-strip"
      aria-label={t.cases}
      className={cn(
        "z-[3] flex flex-col gap-1.5",
        "desk:absolute desk:right-[76px] desk:bottom-4 desk:transition-[left] desk:duration-250 motion-reduce:transition-none",
        showPop ? "desk:left-[calc(var(--lcol-w)+32px)]" : "desk:left-4",
        "mob:order-2 mob:mx-4 mob:mt-3",
      )}
    >
      <div className="flex items-center gap-2">
        <span className="rounded-[6px] bg-white/90 px-2 py-0.5 text-[.78rem] font-bold text-ink">
          {t.cases} · {visible.length}
        </span>
        <span className="rounded-[6px] bg-white/90 px-2 py-0.5 text-[.68rem] text-muted-foreground">{t.sample}</span>
      </div>
      <div className="no-scrollbar-y flex gap-2.5 overflow-x-auto pb-1">
        {visible.map((c) => {
          const on = c.id === selId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => pickCard(c.id)}
              aria-pressed={on}
              className="flex w-[16.85rem] flex-none flex-col gap-1 rounded-[14px] bg-white px-3 py-2.5 text-left text-ink shadow-[0_4px_14px_rgba(17,24,39,.08)]"
              style={{ border: on ? "2px solid #111827" : "1px solid #E3E5E0" }}
            >
              <span className="flex items-center gap-1.5 text-[.7rem] text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: RISK_C[c.risk].c }} />
                {t.risk[c.risk]} · {th ? "เขต" : ""}
                {c.district}
              </span>
              <span className="truncate text-[.88rem] font-bold">
                {c.road} {c.seg}
              </span>
              <span className="text-[.72rem] text-ink-3">{summary(t, c)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
