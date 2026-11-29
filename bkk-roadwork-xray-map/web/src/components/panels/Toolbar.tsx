"use client";

import { ChartColumnBig, PenLine, SlidersHorizontal, Upload } from "lucide-react";
import { activeFilterCount } from "@/lib/cases";
import { useApp, useT } from "@/lib/store";
import { useDraw } from "@/lib/draw-store";
import { cn } from "@/lib/utils";

const tb = "flex h-10 items-center justify-center rounded-[10px] border-0 bg-transparent text-ink hover:bg-hover";

/** filter · dashboard · upload (each opens a dialog) · draw (toggles the draw panel) */
export function Toolbar() {
  const t = useT();
  const openDlg = useApp((s) => s.openDlg);
  const drawOpen = useApp((s) => s.drawOpen);
  const setDrawOpen = useApp((s) => s.setDrawOpen);
  const n = useApp((s) => activeFilterCount(s));

  return (
    <div
      role="toolbar"
      aria-label={t.tools}
      className="flex gap-1 self-start rounded-[14px] border border-line bg-white p-1 shadow-[0_4px_16px_rgba(17,24,39,.08)]"
    >
      <button
        type="button"
        className={cn(tb, "gap-2 px-3 text-[.8rem] font-semibold")}
        onClick={() => openDlg("filter")}
        aria-haspopup="dialog"
        title={t.filters}
      >
        <SlidersHorizontal className="size-[18px]" aria-hidden />
        {t.filters}
        {n > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-bold text-white">
            {n}
          </span>
        )}
      </button>
      <span aria-hidden className="mx-0.5 my-2 w-px bg-line" />
      <button type="button" className={cn(tb, "w-10")} onClick={() => openDlg("dash")} aria-haspopup="dialog" aria-label={t.dash} title={t.dash}>
        <ChartColumnBig className="size-[18px]" aria-hidden />
      </button>
      <button type="button" className={cn(tb, "w-10")} onClick={() => openDlg("upload")} aria-haspopup="dialog" aria-label={t.upload} title={t.upload}>
        <Upload className="size-[18px]" aria-hidden />
      </button>
      <span aria-hidden className="mx-0.5 my-2 w-px bg-line" />
      <button
        type="button"
        className={cn(tb, "w-10", drawOpen && "bg-ink text-white hover:bg-ink-2")}
        onClick={() => {
          if (drawOpen) useDraw.getState().setMode("static");
          setDrawOpen(!drawOpen);
        }}
        aria-pressed={drawOpen}
        aria-label={t.draw}
        title={t.draw}
      >
        <PenLine className="size-[18px]" aria-hidden />
      </button>
    </div>
  );
}
