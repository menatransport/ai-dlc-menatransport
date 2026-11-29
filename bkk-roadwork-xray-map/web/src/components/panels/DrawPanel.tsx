"use client";

import { Download, MousePointer2, Pentagon, Spline, Square, Trash2, X } from "lucide-react";
import { exportGeoJSON, fmtArea, fmtLength, measure, useDraw, type DrawMode } from "@/lib/draw-store";
import { fmt } from "@/lib/i18n";
import { useApp, useT } from "@/lib/store";
import { cn } from "@/lib/utils";

export function DrawPanel() {
  const t = useT();
  const th = useApp((s) => s.lang) === "th";
  const setDrawOpen = useApp((s) => s.setDrawOpen);
  const { mode, features, draw, setMode, remove, clear } = useDraw();

  const tools: { m: DrawMode; label: string; Icon: typeof Spline }[] = [
    { m: "linestring", label: t.drawLine, Icon: Spline },
    { m: "polygon", label: t.drawPoly, Icon: Pentagon },
    { m: "select", label: t.drawSelect, Icon: MousePointer2 },
  ];
  let nLine = 0;
  let nPoly = 0;

  return (
    <section
      aria-label={t.drawTitle}
      className="flex flex-none flex-col gap-3 rounded-[18px] border border-line bg-white p-4 shadow-[0_10px_32px_rgba(17,24,39,.12)]"
    >
      <div className="flex items-start gap-2">
        <div className="flex flex-1 flex-col gap-0.5">
          <h2 className="m-0 text-[1rem] font-bold">{t.drawTitle}</h2>
          <p className="m-0 text-[.74rem] leading-normal text-muted-foreground">{t.drawHint}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMode("static");
            setDrawOpen(false);
          }}
          aria-label={t.close}
          className="-mt-1 -mr-2 flex size-9 flex-none items-center justify-center rounded-[10px] hover:bg-hover"
        >
          <X className="size-4 text-ink-3" aria-hidden />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.drawTitle}>
        {tools.map(({ m, label, Icon }) => {
          const on = mode === m;
          return (
            <button
              key={m}
              type="button"
              disabled={!draw}
              aria-pressed={on}
              onClick={() => setMode(on ? "static" : m)}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-[10px] border px-1.5 py-1.5 text-[.72rem] font-semibold disabled:opacity-50",
                on ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:bg-hover",
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          );
        })}
      </div>

      {features.length === 0 ? (
        <p className="m-0 rounded-[10px] bg-panel px-3 py-2.5 text-[.74rem] text-muted-foreground">{t.drawEmpty}</p>
      ) : (
        <ul className="m-0 flex max-h-[11rem] list-none flex-col gap-1 overflow-auto p-0">
          {features.map((f) => {
            const ms = measure(f);
            const isLine = ms.kind === "line";
            const label = isLine ? fmt(t.drawLineN, ++nLine) : fmt(t.drawPolyN, ++nPoly);
            return (
              <li key={String(f.id)} className="flex items-center gap-2.5 rounded-[10px] border border-line-soft px-2.5 py-1.5">
                {isLine ? <Spline className="size-4 flex-none text-ink-3" aria-hidden /> : <Square className="size-4 flex-none text-ink-3" aria-hidden />}
                <span className="flex min-w-0 flex-1 flex-col leading-snug">
                  <span className="text-[.8rem] font-semibold">{label}</span>
                  <span className="font-mono text-[.72rem] text-ink-4">
                    {isLine ? `${t.length} ${fmtLength(ms.m)}` : `${t.area} ${fmtArea(ms.m, th)}`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => f.id != null && remove(f.id)}
                  aria-label={`${t.drawDelete} ${label}`}
                  title={t.drawDelete}
                  className="flex size-8 flex-none items-center justify-center rounded-[8px] text-ink-3 hover:bg-hover hover:text-alarm"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={features.length === 0}
          onClick={() => exportGeoJSON(features)}
          className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-ink px-3 text-[.8rem] font-semibold text-white disabled:opacity-40"
        >
          <Download className="size-4" aria-hidden />
          {t.drawExport}
        </button>
        <button
          type="button"
          disabled={features.length === 0}
          onClick={clear}
          className="min-h-10 rounded-[10px] border border-line-2 bg-white px-3 text-[.8rem] font-semibold text-ink hover:bg-hover disabled:opacity-40"
        >
          {t.drawClear}
        </button>
      </div>
    </section>
  );
}
