"use client";

import { Cpu, FileText, MapPin, X } from "lucide-react";
import { AGC, RISK_C, caseNo, fmtM, gapInfo, loc, pct, type Case } from "@/lib/cases";
import { useApp, useT } from "@/lib/store";

const eyebrow = "text-[.7rem] font-bold tracking-[.06em] text-muted-foreground uppercase";

export function DetailCard({ c: c0 }: { c: Case }) {
  const t = useT();
  const th = useApp((s) => s.lang) === "th";
  const c = loc(c0, th);
  const closePop = useApp((s) => s.closePop);
  const r = RISK_C[c.risk];
  const g = gapInfo(t, c);
  const p = pct(c);
  const mx = Math.max(c.price, c.avg) * 1.08;
  const tagMap = { overlap: t.fOverlap, price: t.fPrice, warranty: t.fWarranty };
  const diffC = p >= 20 ? "#C2380F" : p >= 10 ? "#B45309" : "#475569";
  const diffTxt = p >= 10 ? `+${p}%` : t.same;
  const fields: [string, string][] = [
    [t.fk[0], c.road],
    [t.fk[1], c.seg],
    [t.fk[2], c.works.map((w) => `${fmtM(t, w.s)}–${fmtM(t, w.e - 1)}`).join(", ")],
    [t.fk[3], `${c.price.toLocaleString("en-US")} ${c.unit}`],
  ];

  return (
    <article
      aria-label={`${c.road} ${c.seg}`}
      className="flex min-h-0 flex-[0_1_auto] flex-col rounded-[18px] border border-line bg-white shadow-[0_10px_32px_rgba(17,24,39,.12)] desk:overflow-auto"
    >
      {/* header, tinted by risk */}
      <div className="flex flex-col gap-2.5 rounded-t-[18px] border-b border-[#E8EAE5] px-4 pt-3.5 pb-4" style={{ background: r.bg }}>
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="flex size-7 flex-none items-center justify-center rounded-full text-[13px] font-bold text-white shadow-[0_0_0_3px_#FFFFFF]"
            style={{ background: r.c }}
          >
            {caseNo(c)}
          </span>
          <span className="text-[.75rem] font-bold tracking-[.02em]" style={{ color: r.fg }}>
            {t.risk[c.risk]}
          </span>
          <span className="font-mono text-[.72rem] text-ink-4">AI {c.conf}%</span>
          <button
            type="button"
            onClick={closePop}
            aria-label={t.close}
            title={t.close}
            className="-mr-2 ml-auto flex size-9 items-center justify-center rounded-[10px] bg-white/70 hover:bg-white"
          >
            <X className="size-4 text-ink-3" aria-hidden />
          </button>
        </div>
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[1.45rem] leading-[1.2] font-bold text-ink">{c.road}</h2>
          <span className="text-[.9rem] font-medium text-ink-3">{c.seg}</span>
        </div>
        <span className="flex items-center gap-1.5 text-[.78rem] text-ink-4">
          <MapPin className="size-3.5" aria-hidden />
          {t.districtPrefix}
          {c.district}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {c.types.map((k) => (
            <span
              key={k}
              className="inline-flex h-6 items-center rounded-full border border-line bg-white px-2.5 text-[.72rem] font-medium text-ink-3"
            >
              {tagMap[k]}
            </span>
          ))}
        </div>
      </div>

      {/* timeline: 24 months, Oct 25 – Sep 27 */}
      <div className="flex flex-col gap-2.5 border-b border-line-soft p-4">
        <div className="flex items-baseline justify-between">
          <span className={eyebrow}>{t.timeline}</span>
          {g && <span className="text-[.75rem] font-semibold text-alarm-2">{g.txt}</span>}
        </div>
        {c.works.map((w) => (
          <div key={w.name + w.what} className="flex flex-col gap-1">
            <div className="flex justify-between gap-2 text-[.75rem]">
              <span className="text-ink-2">
                <b className="font-semibold">{w.name}</b> · {w.what}
              </span>
              <span className="whitespace-nowrap text-muted-foreground">
                {fmtM(t, w.s)} – {fmtM(t, w.e - 1)}
              </span>
            </div>
            <div className="relative h-3 rounded-[6px] bg-hover">
              {g && (
                <span
                  className="hatch absolute -top-[3px] -bottom-[3px]"
                  style={{ left: `${(g.l / 24) * 100}%`, width: `${((g.r - g.l) / 24) * 100}%` }}
                />
              )}
              <span
                className="absolute inset-y-0 rounded-[6px]"
                style={{ left: `${(w.s / 24) * 100}%`, width: `${((w.e - w.s) / 24) * 100}%`, background: AGC[w.ag] }}
              />
            </div>
          </div>
        ))}
        <div className="flex justify-between font-mono text-[.68rem] text-soft">
          {t.axis.map((a) => (
            <span key={a}>{a}</span>
          ))}
        </div>
      </div>

      {/* unit price */}
      <div className="flex flex-col gap-2 border-b border-line-soft p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="flex flex-col gap-0.5">
            <span className={eyebrow}>{t.price}</span>
            <span className="text-[.8rem] text-ink-2">{c.item}</span>
          </span>
          <span
            className="rounded-full border px-2.5 py-0.5 text-[.78rem] font-bold whitespace-nowrap"
            style={{ color: diffC, borderColor: diffC }}
          >
            {diffTxt}
          </span>
        </div>
        <div className="grid grid-cols-[6.3rem_1fr_auto] items-center gap-x-2.5 gap-y-1.5 text-[.75rem]">
          <span className="text-ink-3">{t.thisProj}</span>
          <Bar w={(c.price / mx) * 100} color={diffC} />
          <span className="font-mono text-ink">{c.price.toLocaleString("en-US")}</span>
          <span className="text-ink-3">{t.avg}</span>
          <Bar w={(c.avg / mx) * 100} color="#9CA3AF" />
          <span className="font-mono text-ink">{c.avg.toLocaleString("en-US")}</span>
        </div>
        <span className="text-[.7rem] text-soft">{c.unit}</span>
      </div>

      {/* AI recommendation */}
      <div className="flex flex-col gap-3 p-4">
        <div className="flex gap-2.5 rounded-[14px] bg-ink p-3.5 text-white">
          <Cpu className="mt-0.5 size-[18px] flex-none" strokeWidth={1.8} aria-hidden />
          <div className="flex flex-col gap-1">
            <span className="text-[.7rem] font-bold tracking-[.06em] text-[#D1D5DB] uppercase">{t.ai}</span>
            <span className="text-[.84rem] leading-[1.55]">{th ? c.ai : c.aiEn}</span>
          </div>
        </div>
        <details className="text-[.78rem] text-ink-3">
          <summary className="min-h-7 cursor-pointer font-semibold text-ink-2">{t.extracted}</summary>
          <dl className="mt-2 mb-0 grid grid-cols-[6rem_1fr] gap-x-2.5 gap-y-1">
            {fields.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-soft">{k}</dt>
                <dd className="m-0 text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 mb-0 text-soft">{c.doc}</p>
        </details>
      </div>

      <div className="bottom-0 flex flex-wrap gap-2 rounded-b-[18px] desk:sticky border-t border-line-soft bg-white px-4 py-3">
        <button
          type="button"
          className="min-h-11 flex-[1_1_auto] rounded-[10px] bg-ink px-3.5 text-[.82rem] font-semibold text-white hover:bg-ink-2"
        >
          {t.notify}
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] border border-line-2 bg-white px-3.5 text-[.82rem] font-semibold text-ink hover:bg-hover"
        >
          <FileText className="size-[15px]" aria-hidden />
          {t.openDoc}
        </button>
      </div>
    </article>
  );
}

function Bar({ w, color }: { w: number; color: string }) {
  return (
    <span className="relative h-2.5 rounded-[5px] bg-hover">
      <span className="absolute inset-y-0 left-0 rounded-[5px]" style={{ width: `${w}%`, background: color }} />
    </span>
  );
}
