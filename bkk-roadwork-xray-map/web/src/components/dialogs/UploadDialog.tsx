"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AGENCIES } from "@/lib/cases";
import { fmt } from "@/lib/i18n";
import { useApp, useT, type Fy } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ResponsiveDialog, btn1, btn2, eyebrow } from "./ResponsiveDialog";

const UP_TYPES = ["tor", "budget", "permit", "plan"] as const;
type UpType = (typeof UP_TYPES)[number];
const selCls = "h-11! w-full rounded-[10px] border-line-2 bg-white px-3 text-[.86rem] text-ink";

/** UI only: nothing is sent anywhere */
export function UploadDialog() {
  const t = useT();
  const dlg = useApp((s) => s.dlg);
  const openDlg = useApp((s) => s.openDlg);
  const appFy = useApp((s) => s.fy);
  const [upType, setUpType] = useState<UpType>("tor");
  const [fy, setFy] = useState<Fy | null>(null);
  const [owner, setOwner] = useState<string>("bma");
  const [picked, setPicked] = useState(0);
  const close = () => openDlg("");

  const uploads = [
    { name: "TOR ปรับปรุงทางเท้า ถ.สุขุมวิท ซ.71–101.pdf", ext: "PDF", pct: 100, status: t.st[0], bg: "#E7F3EC", fg: "#1E6B3A" },
    { name: "แผนงานวางท่อ กปน. ปี 2569.xlsx", ext: "XLS", pct: 60, status: t.st[1], bg: "#E8F0FE", fg: "#1D4AB0" },
    { name: "คำของบประมาณ สนน. ปี 2569.pdf", ext: "PDF", pct: 0, status: t.st[2], bg: "#F3F4F1", fg: "#374151" },
  ];

  return (
    <ResponsiveDialog
      open={dlg === "upload"}
      onClose={close}
      width={600}
      title={t.upload}
      sub={t.upSub}
      bodyClassName="flex flex-col gap-[18px]"
      footer={
        <>
          <button type="button" className={`${btn2} mr-auto`} onClick={close}>
            {t.cancel}
          </button>
          <button type="button" className={btn1}>
            {t.upGo}
          </button>
        </>
      }
    >
      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className={`${eyebrow} mb-2`}>{t.upType}</legend>
        <RadioGroup value={upType} onValueChange={(v) => setUpType(v as UpType)} className="grid grid-cols-2 gap-2 mob:grid-cols-1">
          {UP_TYPES.map((k, i) => {
            const on = upType === k;
            return (
              <label
                key={k}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 py-2 text-[.86rem] text-ink-2",
                  on ? "border-ink bg-panel" : "border-line bg-white hover:bg-panel",
                )}
              >
                <RadioGroupItem value={k} className="size-[18px] border-[#9CA3AF] data-[state=checked]:border-ink [&_svg]:fill-ink" />
                <span className="flex flex-col leading-[1.35]">
                  <span className="font-semibold">{t.ut[i][0]}</span>
                  <span className="text-[.85em] text-muted-foreground">{t.ut[i][1]}</span>
                </span>
              </label>
            );
          })}
        </RadioGroup>
      </fieldset>

      <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-[16px] border-[1.5px] border-dashed border-[#C9CDC5] bg-panel px-4 py-7 text-center hover:border-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
        <input
          type="file"
          multiple
          accept=".pdf,.docx,.xlsx,.jpg,.png"
          className="absolute size-px opacity-0"
          onChange={(e) => setPicked(e.target.files?.length ?? 0)}
        />
        <span className="flex size-12 items-center justify-center rounded-[14px] border border-line bg-white">
          <Upload className="size-[22px] text-ink" aria-hidden />
        </span>
        <span className="text-[.92rem] font-semibold text-ink">
          {picked > 0 ? fmt(t.dropPicked, picked) : (
            <>
              {t.dropMain} <span className="underline">{t.dropPick}</span>
            </>
          )}
        </span>
        <span className="text-[.76rem] text-muted-foreground">{t.dropHint}</span>
      </label>

      <div className="grid grid-cols-2 gap-3 mob:grid-cols-1">
        <div className="flex flex-col gap-1.5">
          <span className={eyebrow} id="up-fy">{t.upFy}</span>
          <Select value={fy ?? appFy} onValueChange={(v) => setFy(v as Fy)}>
            <SelectTrigger aria-labelledby="up-fy" className={selCls}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="fy69">{t.fy69}</SelectItem>
              <SelectItem value="fy70">{t.fy70}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className={eyebrow} id="up-owner">{t.upOwner}</span>
          <Select value={owner} onValueChange={setOwner}>
            <SelectTrigger aria-labelledby="up-owner" className={selCls}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {AGENCIES.map((k) => (
                <SelectItem key={k} value={k}>
                  {t.ag[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className={eyebrow}>{t.upRecent}</span>
        {uploads.map((f) => (
          <div key={f.name} className="flex items-center gap-3 rounded-[12px] border border-[#E8EAE5] px-3 py-2.5">
            <span className="flex size-9 flex-none items-center justify-center rounded-[10px] bg-[#F3F4F1] font-mono text-[10px] font-bold text-ink-3">
              {f.ext}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-[.82rem] font-semibold text-ink">{f.name}</span>
              <span className="h-1 overflow-hidden rounded-[2px] bg-line-soft">
                <span className="block h-full bg-ink" style={{ width: `${f.pct}%` }} />
              </span>
            </span>
            <span className="flex-none rounded-full px-2.5 py-[3px] text-[.72rem] font-semibold" style={{ background: f.bg, color: f.fg }}>
              {f.status}
            </span>
          </div>
        ))}
      </div>
    </ResponsiveDialog>
  );
}
