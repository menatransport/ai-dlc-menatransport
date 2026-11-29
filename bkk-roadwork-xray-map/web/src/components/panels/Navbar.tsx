"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp, useT, useView, type Fy } from "@/lib/store";
import { exportCasesCsv } from "@/lib/export";
import { SearchBox } from "./SearchBox";
import { DisplayMenu } from "./MapControls";

function BrandMark() {
  return (
    <span className="flex size-[34px] flex-none items-center justify-center rounded-[9px] bg-ink">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
        <path d="M6 15l4-6 4 4 4-5" />
      </svg>
    </span>
  );
}

export function Navbar() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const fy = useApp((s) => s.fy);
  const setFy = useApp((s) => s.setFy);
  const { visible } = useView();

  return (
    <header className="relative z-[5] flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line bg-white px-5 py-2.5">
      <a href="#" className="flex items-center gap-2.5 text-ink no-underline" aria-label={t.brand}>
        <BrandMark />
        <span className="flex flex-col leading-[1.2]">
          <span className="text-[1.05rem] font-bold">{t.brand}</span>
          <span className="text-[.78rem] text-muted-foreground">{t.sub}</span>
        </span>
      </a>

      <div className="ml-auto desk:hidden">
        <DisplayMenu />
      </div>

      <div className="ml-auto flex flex-wrap items-center justify-end gap-2 mob:w-full mob:justify-start">
        <SearchBox />
        <Select value={fy} onValueChange={(v) => setFy(v as Fy)}>
          <SelectTrigger
            aria-label={t.fyLabel}
            className="h-10! rounded-[10px] border-line-2 bg-white px-2.5 text-[.88rem] font-medium text-ink"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            <SelectItem value="fy69">{t.fy69}</SelectItem>
            <SelectItem value="fy70">{t.fy70}</SelectItem>
          </SelectContent>
        </Select>
        <Button
          type="button"
          title={t.exportCsv}
          onClick={() => exportCasesCsv(visible, lang)}
          className="h-10 gap-2 rounded-[10px] bg-ink px-4 text-[.88rem] font-semibold text-white hover:bg-ink-2"
        >
          <Download className="size-4" aria-hidden />
          {t.export}
        </Button>
      </div>
    </header>
  );
}
