"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AGC, AGENCIES, CASES, RISKS, RISK_C, matchFilter, matchLayer, visibleCases, type FilterType } from "@/lib/cases";
import { useApp, useT } from "@/lib/store";
import { ResponsiveDialog, btn1, btn2, eyebrow } from "./ResponsiveDialog";

const row = "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] px-3 text-[.86rem] text-ink-2 hover:bg-panel";
const cnt = "font-mono text-[.74rem] text-muted-foreground";
const ctl = "size-[18px] rounded-[4px] border-[#9CA3AF] data-[state=checked]:border-ink data-[state=checked]:bg-ink";

export function FilterDialog() {
  const t = useT();
  const s = useApp();
  const fs = { filter: s.filter, risks: s.risks, layers: s.layers };
  const visible = visibleCases(fs).length;
  const close = () => s.openDlg("");

  const types: [FilterType, string][] = [
    ["all", t.fAll],
    ["overlap", t.fOverlap],
    ["price", t.fPrice],
    ["warranty", t.fWarranty],
  ];

  return (
    <ResponsiveDialog
      open={s.dlg === "filter"}
      onClose={close}
      width={560}
      title={t.filters}
      sub={`${t.showing} ${visible} / ${CASES.length} ${t.items}`}
      bodyClassName="flex flex-col gap-5"
      footer={
        <>
          <button type="button" className={`${btn2} mr-auto`} onClick={s.clearFilters}>
            {t.clear}
          </button>
          <button type="button" className={btn1} onClick={close}>
            {t.showing} {visible} {t.items}
          </button>
        </>
      }
    >
      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className={`${eyebrow} mb-2`}>{t.fType}</legend>
        <RadioGroup value={s.filter} onValueChange={(v) => s.setFilter(v as FilterType)} className="gap-0.5">
          {types.map(([k, label]) => {
            const n = CASES.filter((x) => matchFilter(x, k) && matchLayer(x, fs)).length;
            return (
              <label key={k} className={row}>
                <RadioGroupItem value={k} className="size-[18px] border-[#9CA3AF] data-[state=checked]:border-ink [&_svg]:fill-ink" />
                <span className="flex-1">{label}</span>
                <span className={cnt}>{n}</span>
              </label>
            );
          })}
        </RadioGroup>
      </fieldset>

      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className={`${eyebrow} mb-2`}>{t.fRisk}</legend>
        <div className="grid grid-cols-3 gap-2 mob:grid-cols-1">
          {RISKS.map((k) => {
            const n = CASES.filter((x) => x.risk === k && matchFilter(x, s.filter)).length;
            return (
              <label key={k} className={`${row} border border-line`}>
                <Checkbox checked={s.risks[k]} onCheckedChange={() => s.toggleRisk(k)} className={ctl} />
                <span className="size-2.5 flex-none rounded-full" style={{ background: RISK_C[k].c }} />
                <span className="flex-1">{t.risk[k]}</span>
                <span className={cnt}>{n}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className={`${eyebrow} mb-2`}>{t.agencies}</legend>
        <div className="grid grid-cols-2 gap-2">
          {AGENCIES.map((k) => {
            const n = CASES.filter((x) => matchFilter(x, s.filter) && x.works.some((w) => w.ag === k)).length;
            return (
              <label key={k} className={`${row} border border-line`}>
                <Checkbox checked={s.layers[k]} onCheckedChange={() => s.toggleLayer(k)} className={ctl} />
                <span className="size-2.5 flex-none rounded-[3px]" style={{ background: AGC[k] }} />
                <span className="flex-1">{t.ag[k]}</span>
                <span className={cnt}>{n}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </ResponsiveDialog>
  );
}
