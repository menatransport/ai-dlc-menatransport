"use client";

import { ChevronDown, Minus, Plus } from "lucide-react";
import { Popover } from "radix-ui";
import { useApp, useT, type FontSize } from "@/lib/store";
import type { Lang } from "@/lib/i18n";

const card = "border border-line bg-white shadow-[0_4px_16px_rgba(17,24,39,.08)]";

/** mobile: one navbar button opening TH / EN + text size (ก ก ก) */
export function DisplayMenu() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const fs = useApp((s) => s.fs);
  const setLang = useApp((s) => s.setLang);
  const setFs = useApp((s) => s.setFs);
  const sizes: FontSize[] = [14, 16, 18];
  const seg = "flex-1 h-10 rounded-[9px] border-0 font-semibold transition-colors";

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={t.display}
        title={t.display}
        className="flex h-10 flex-none items-center gap-1.5 rounded-[10px] border border-line-2 bg-white pr-2 pl-2.5 text-ink data-[state=open]:bg-hover desk:hidden"
      >
        <span className="text-[12px] font-bold tracking-[.04em]">{lang.toUpperCase()}</span>
        <span aria-hidden className="h-4 w-px bg-line" />
        <span aria-hidden className="text-[15px] leading-none font-semibold">ก</span>
        <ChevronDown aria-hidden className="size-3.5 text-ink-4" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className={`z-50 w-[232px] rounded-[14px] p-3 ${card} shadow-[0_10px_32px_rgba(17,24,39,.14)]`}
        >
          <p className="m-0 mb-1.5 text-[12px] font-medium text-muted-foreground">{t.langTitle}</p>
          <div className="flex gap-1 rounded-[11px] bg-[#F1F2EE] p-1">
            {(["th", "en"] as Lang[]).map((k, i) => {
              const on = lang === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLang(k)}
                  aria-pressed={on}
                  className={`${seg} text-[13px]`}
                  style={{ background: on ? "#111827" : "transparent", color: on ? "#FFFFFF" : "#374151" }}
                >
                  {t.lang[i]}
                </button>
              );
            })}
          </div>
          <p className="m-0 mt-3 mb-1.5 text-[12px] font-medium text-muted-foreground">{t.size}</p>
          <div className="flex gap-1 rounded-[11px] bg-[#F1F2EE] p-1">
            {sizes.map((s) => {
              const on = fs === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFs(s)}
                  aria-pressed={on}
                  aria-label={`${t.size} ${s}px`}
                  className={`${seg} leading-none`}
                  style={{
                    fontSize: s,
                    background: on ? "#FFFFFF" : "transparent",
                    color: on ? "#111827" : "#5B6472",
                    boxShadow: on ? "0 1px 3px rgba(17,24,39,.12)" : "none",
                  }}
                >
                  ก
                </button>
              );
            })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** desktop right edge: TH / EN + text size (ก ก ก) */
export function Switcher() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const fs = useApp((s) => s.fs);
  const setLang = useApp((s) => s.setLang);
  const setFs = useApp((s) => s.setFs);
  const langs: [Lang, string, string][] = [
    ["th", "TH", t.lang[0]],
    ["en", "EN", t.lang[1]],
  ];
  const sizes: FontSize[] = [14, 16, 18];

  return (
    <div
      className={`absolute top-1/2 right-4 z-[4] flex -translate-y-1/2 flex-col items-center gap-1 rounded-[14px] p-1.5 mob:hidden ${card}`}
    >
      {langs.map(([k, label, aria]) => {
        const on = lang === k;
        return (
          <button
            key={k}
            type="button"
            onClick={() => setLang(k)}
            aria-pressed={on}
            aria-label={aria}
            className="size-10 rounded-[10px] border-0 text-[12px] font-bold tracking-[.04em]"
            style={{ background: on ? "#111827" : "transparent", color: on ? "#FFFFFF" : "#374151" }}
          >
            {label}
          </button>
        );
      })}
      <span aria-hidden className="my-1 h-px w-6 bg-line" />
      {sizes.map((s) => {
        const on = fs === s;
        return (
          <button
            key={s}
            type="button"
            onClick={() => setFs(s)}
            aria-pressed={on}
            aria-label={`${t.size} ${s}px`}
            className="size-10 rounded-[10px] border-0 leading-none font-semibold"
            style={{ fontSize: s, background: on ? "#F1F2EE" : "transparent", color: on ? "#111827" : "#5B6472" }}
          >
            ก
          </button>
        );
      })}
    </div>
  );
}

export function ZoomControls() {
  const t = useT();
  const map = useApp((s) => s.map);
  const btn = "flex size-11 items-center justify-center border-0 bg-white hover:bg-hover disabled:opacity-40";
  return (
    <div className={`absolute right-4 bottom-4 z-[4] flex flex-col overflow-hidden rounded-[12px] ${card}`}>
      <button type="button" className={btn} disabled={!map} onClick={() => map?.zoomIn()} aria-label={t.zoomIn} title={t.zoomIn}>
        <Plus className="size-4 text-ink" aria-hidden />
      </button>
      <span aria-hidden className="h-px bg-line" />
      <button type="button" className={btn} disabled={!map} onClick={() => map?.zoomOut()} aria-label={t.zoomOut} title={t.zoomOut}>
        <Minus className="size-4 text-ink" aria-hidden />
      </button>
    </div>
  );
}

export function Attribution() {
  return (
    <p className="absolute right-1.5 bottom-0 z-[4] m-0 rounded-tl-[6px] bg-white/80 px-1.5 text-[10px] leading-[14px] text-ink-4">
      ©{" "}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="text-ink-4 underline-offset-2 hover:underline">
        OpenStreetMap contributors
      </a>{" "}
      ·{" "}
      <a href="https://protomaps.com" target="_blank" rel="noreferrer" className="text-ink-4 underline-offset-2 hover:underline">
        Protomaps
      </a>
    </p>
  );
}
