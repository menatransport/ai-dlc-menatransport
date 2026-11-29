"use client";

import { AGC, AGENCIES, CASES, loc, pct, type IssueType } from "@/lib/cases";
import { useApp, useT, useView } from "@/lib/store";
import { exportCasesCsv } from "@/lib/export";
import { ResponsiveDialog, btn1, eyebrow } from "./ResponsiveDialog";

const dcard = "flex min-w-0 flex-col gap-3.5 rounded-[14px] border border-[#E8EAE5] bg-white p-4";

function HBar({ label, v, w, c, swatch }: { label: string; v: number; w: number; c: string; swatch?: boolean }) {
  return (
    <div className="grid grid-cols-[120px_1fr_32px] items-center gap-2.5 text-[.8rem] mob:grid-cols-[96px_1fr_28px]" title={`${label}: ${v}`}>
      <span className="flex items-center gap-1.5 truncate text-ink-3">
        {swatch && <span className="size-2 flex-none rounded-[2px]" style={{ background: c }} />}
        <span className="truncate">{label}</span>
      </span>
      <span className="h-3.5 rounded-r-[4px] bg-hover">
        <span className="block h-full rounded-r-[4px]" style={{ width: `${w}%`, background: c }} />
      </span>
      <span className="text-right font-mono text-ink">{v}</span>
    </div>
  );
}

export function DashboardDialog() {
  const t = useT();
  const dlg = useApp((s) => s.dlg);
  const openDlg = useApp((s) => s.openDlg);
  const fy = useApp((s) => s.fy);
  const lang = useApp((s) => s.lang);
  const { visible } = useView();

  const kpis = [
    { v: "62", l: t.kp[0], c: "#111827" },
    { v: "28", l: t.kp[1], c: "#C2380F" },
    { v: "1,437", l: t.kp[2], c: "#111827" },
    { v: "1,039", l: t.kp[3], c: "#111827" },
  ];

  const tCount: Record<IssueType, number> = { overlap: 0, price: 0, warranty: 0 };
  CASES.forEach((c) => c.types.forEach((k) => tCount[k]++));
  const tMax = Math.max(...Object.values(tCount));
  const typeBars: [IssueType, string][] = [
    ["overlap", t.fOverlap],
    ["price", t.fPrice],
    ["warranty", t.fWarranty],
  ];

  const agN = { bma: 0, water: 0, power: 0, telecom: 0 };
  CASES.forEach((c) => c.works.forEach((w) => agN[w.ag]++));
  const agMax = Math.max(...Object.values(agN));

  const pMax = Math.max(...CASES.map(pct)) * 1.15;
  const cols = CASES.map((c) => {
    const v = pct(c);
    return { id: c.id, road: loc(c, lang === "th").road, txt: `+${v}%`, h: Math.max(2, (v / pMax) * 100), c: v >= 20 ? "#C2380F" : "#9CA3AF" };
  });

  return (
    <ResponsiveDialog
      open={dlg === "dash"}
      onClose={() => openDlg("")}
      width={920}
      title={t.dash}
      sub={`${t[fy]} · ${t.sample}`}
      bodyClassName="flex flex-col gap-4 bg-panel"
      footer={
        <>
          <span className="mr-auto text-[.74rem] text-soft">{t.kpiNote}</span>
          <button type="button" className={btn1} onClick={() => exportCasesCsv(visible, lang)}>
            {t.export}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-4 gap-3 mob:grid-cols-2">
        {kpis.map((k) => (
          <div key={k.l} className={`${dcard} gap-1 px-4 py-3.5`}>
            <span className="font-mono text-[1.6rem] leading-[1.15] font-bold" style={{ color: k.c }}>
              {k.v}
            </span>
            <span className="text-[.74rem] leading-[1.4] text-muted-foreground">{k.l}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mob:grid-cols-1">
        <div className={dcard}>
          <span className={eyebrow}>{t.chType}</span>
          <div className="flex flex-col gap-2.5">
            {typeBars.map(([k, label]) => (
              <HBar key={k} label={label} v={tCount[k]} w={(tCount[k] / tMax) * 100} c="#334155" />
            ))}
          </div>
        </div>
        <div className={dcard}>
          <span className={eyebrow}>{t.chAgency}</span>
          <div className="flex flex-col gap-2.5">
            {AGENCIES.map((k) => (
              <HBar key={k} label={t.ag[k]} v={agN[k]} w={(agN[k] / agMax) * 100} c={AGC[k]} swatch />
            ))}
          </div>
        </div>

        <div className={`${dcard} col-span-full`}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <span className={eyebrow}>{t.chPrice}</span>
            <span className="text-[.72rem] text-muted-foreground">{t.chPriceNote}</span>
          </div>
          <div
            className="relative grid h-[180px] grid-cols-6 items-end gap-3 border-b border-[#C9CDC5] mob:gap-1.5"
            role="img"
            aria-label={`${t.chPrice}: ${cols.map((p) => `${p.road} ${p.txt}`).join(", ")}`}
          >
            <span className="pointer-events-none absolute inset-x-0 border-t border-dashed border-faint" style={{ bottom: `${(20 / pMax) * 100}%` }}>
              <span className="absolute -top-[18px] right-0 bg-white px-1 text-[.66rem] text-muted-foreground">{t.threshold}</span>
            </span>
            {cols.map((p) => (
              <div key={p.id} className="flex h-full flex-col items-center justify-end gap-1" title={`${p.road}: ${p.txt}`}>
                <span className="font-mono text-[.74rem] text-ink">{p.txt}</span>
                <span className="block w-full max-w-11 rounded-t-[4px]" style={{ height: `${p.h}%`, background: p.c }} />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-6 gap-3 text-center text-[.72rem] text-muted-foreground mob:gap-1.5 mob:text-[.62rem]">
            {cols.map((p) => (
              <span key={p.id}>{p.road}</span>
            ))}
          </div>
        </div>
      </div>
    </ResponsiveDialog>
  );
}
