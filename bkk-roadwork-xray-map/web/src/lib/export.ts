import { DICT, type Lang } from "./i18n";
import { caseNo, fmtM, loc, pct, summary, type Case } from "./cases";
import { downloadText } from "./draw-store";

const cell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** visible cases as CSV (UTF-8 BOM so Excel opens Thai correctly) */
export function exportCasesCsv(cases: Case[], lang: Lang) {
  const t = DICT[lang];
  const head =
    lang === "th"
      ? ["ลำดับ", "รหัส", "ถนน", "ช่วง", "เขต", "ระดับความเสี่ยง", "สรุป", "งาน", "ราคา/หน่วย", "เฉลี่ย 50 เขต", "หน่วย", "ต่างจากเฉลี่ย (%)", "AI (%)", "เอกสาร"]
      : ["No.", "ID", "Road", "Segment", "District", "Risk", "Summary", "Works", "Unit price", "50-district avg", "Unit", "Diff vs avg (%)", "AI (%)", "Document"];
  const rows = cases.map((c0) => loc(c0, lang === "th")).map((c) => [
    caseNo(c),
    c.id,
    c.road,
    c.seg,
    c.district,
    t.risk[c.risk],
    summary(t, c),
    c.works.map((w) => `${w.name} ${w.what} (${fmtM(t, w.s)}–${fmtM(t, w.e - 1)})`).join(" | "),
    c.price,
    c.avg,
    c.unit,
    pct(c),
    c.conf,
    c.doc,
  ]);
  const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  downloadText(`﻿${csv}`, `bkk-roadwork-xray-${lang}.csv`, "text/csv;charset=utf-8");
}
