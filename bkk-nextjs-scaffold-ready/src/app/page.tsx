"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Layers,
  Loader2,
  ShieldAlert,
  Sparkles,
  Building2,
} from "lucide-react";
import type {
  AnalyzeApiResponse,
  AnalyzeRequest,
  CaseRecord,
  CaseWorkflowStatus,
  UrgencyLevel,
} from "@/types/contract";

const URGENCY_BADGE: Record<UrgencyLevel, { label: string; className: string }> = {
  CRITICAL: {
    label: "CRITICAL — สั่งระงับ / ยุบรวมด่วน",
    className: "bg-red-600 text-white",
  },
  HIGH: {
    label: "HIGH — เฝ้าระวังคอขวดจราจร",
    className: "bg-amber-500 text-white",
  },
  NORMAL: {
    label: "NORMAL — ไม่พบความซ้อนทับ",
    className: "bg-emerald-600 text-white",
  },
  NEEDS_CLARIFICATION: {
    label: "NEEDS CLARIFICATION — ขอผังพิกัดเพิ่ม",
    className: "bg-yellow-400 text-slate-900",
  },
};

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"ANALYZE" | "DASHBOARD">("ANALYZE");
  const [rawText, setRawText] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    mimeType: string;
    base64: string;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [latestCase, setLatestCase] = useState<CaseRecord | null>(null);
  const [cases, setCases] = useState<CaseRecord[]>([]);

  async function fetchCases() {
    try {
      const res = await fetch("/api/cases");
      const data = await res.json();
      if (data.ok && Array.isArray(data.cases)) {
        setCases(data.cases);
      }
    } catch {
      // ignore initial fetch error
    }
  }

  useEffect(() => {
    fetchCases();
  }, []);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setFileInfo({
        name: file.name,
        mimeType: file.type || "application/pdf",
        base64,
      });
      setErrorBanner(null);
    };
    reader.readAsDataURL(file);
  }

  async function handleAnalyzeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setErrorBanner(null);

    const payload: AnalyzeRequest = {
      inputMode: fileInfo ? "FILE" : "TEXT",
      rawText: rawText.trim() || undefined,
      fileBase64: fileInfo?.base64,
      fileMimeType: fileInfo?.mimeType,
      fileName: fileInfo?.name,
      selectedDistrict: selectedDistrict || undefined,
    };

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as AnalyzeApiResponse;

      if (!data.ok) {
        setErrorBanner(data.userMessageTH);
        setLatestCase(null);
      } else {
        setLatestCase(data.caseRecord);
        await fetchCases();
      }
    } catch {
      setErrorBanner("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUpdateStatus(id: string, workflowStatus: CaseWorkflowStatus) {
    try {
      const res = await fetch("/api/cases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, workflowStatus }),
      });
      const data = await res.json();
      if (data.ok) {
        if (latestCase?.id === id) {
          setLatestCase(data.caseRecord);
        }
        await fetchCases();
      }
    } catch {
      // ignore
    }
  }

  const totalSavedTHB = cases.reduce((acc, c) => acc + (c.financialImpactTHB || 0), 0);
  const criticalCount = cases.filter((c) => c.urgencyLevel === "CRITICAL").length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header มาตรฐานกรุงเทพมหานคร */}
      <header className="bg-emerald-900 text-white shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3">
            <Building2 className="h-9 w-9 text-emerald-300" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                BKK Roadwork & Utility Conflict X-Ray
              </h1>
              <p className="text-sm text-emerald-200">
                ระบบผู้ช่วยสกัดกั้นการขุดถนนซ้ำซ้อนข้าม 7 หน่วยงาน & ตรวจสอบระยะค้ำประกันสัญญา กทม.
              </p>
            </div>
          </div>

          <div className="flex rounded-xl bg-emerald-950/60 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("ANALYZE")}
              className={`rounded-lg px-5 py-2.5 text-base font-semibold transition ${
                activeTab === "ANALYZE"
                  ? "bg-white text-emerald-950 shadow"
                  : "text-emerald-100 hover:bg-emerald-800/60"
              }`}
            >
              1. ตรวจสอบเอกสารคำขอใหม่
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("DASHBOARD")}
              className={`rounded-lg px-5 py-2.5 text-base font-semibold transition ${
                activeTab === "DASHBOARD"
                  ? "bg-white text-emerald-950 shadow"
                  : "text-emerald-100 hover:bg-emerald-800/60"
              }`}
            >
              2. ศูนย์สั่งการ กทม. ({cases.length})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {activeTab === "ANALYZE" ? (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* ฝั่งซ้าย: อัปโหลดเอกสาร PDF / รูปภาพ หรือวางข้อความ */}
            <form
              onSubmit={handleAnalyzeSubmit}
              className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <FileUp className="h-6 w-6 text-emerald-700" />
                อัปโหลดประกาศ / คำขออนุญาตขุดเขตทาง
              </h2>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-400 bg-emerald-50/50 p-6 text-center hover:bg-emerald-50">
                <FileUp className="mb-2 h-10 w-10 text-emerald-700" />
                <span className="text-base font-semibold text-emerald-950">
                  {fileInfo ? `ไฟล์ที่เลือก: ${fileInfo.name}` : "คลิกเลือกไฟล์ PDF หรือรูปภาพเอกสารราชการ"}
                </span>
                <span className="mt-1 text-xs text-slate-600">
                  รองรับเอกสารภาษาไทย เลขไทย ๐-๙ (OpenThai 2.2 Local OCR + AI 4-Stage Pipeline)
                </span>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  หรือวางข้อความประกาศโครงการเพิ่มเติม
                </label>
                <textarea
                  rows={4}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="เช่น โครงการวางท่อประปา ถนนพระราม ๙ ขาเข้า ช่วงซอย ๑๓ ถึงซอย ๑๙..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  ระบุสำนักงานเขต (ถ้าทราบ)
                </label>
                <input
                  type="text"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  placeholder="เช่น ดอนเมือง, ห้วยขวาง, วัฒนา, จตุจักร"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-4 text-lg font-bold text-white shadow hover:bg-emerald-800 disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    กำลังเดินสายพาน AI 4 ด่านสด...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-6 w-6" />
                    เริ่มวิเคราะห์พิกัดซ้อนทับ & สัญญาค้ำประกัน
                  </>
                )}
              </button>
            </form>

            {/* ฝั่งขวา: แสดงสายพาน AI 4 ด่าน และผลลัพธ์ (วันแข่งให้ Dev 3 สั่ง Kiro เติมแผนที่เส้นถนนตรงนี้) */}
            <div className="space-y-6 lg:col-span-7">
              {errorBanner && (
                <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 text-amber-950 shadow-sm">
                  <AlertTriangle className="mt-0.5 h-7 w-7 shrink-0 text-amber-600" />
                  <div>
                    <h3 className="text-lg font-bold">ระบบคัดกรองแจ้งเตือน</h3>
                    <p className="mt-1 text-base">{errorBanner}</p>
                  </div>
                </div>
              )}

              {latestCase ? (
                <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                        URGENCY_BADGE[latestCase.urgencyLevel].className
                      }`}
                    >
                      {URGENCY_BADGE[latestCase.urgencyLevel].label}
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      ความมั่นใจ AI: {latestCase.confidenceScore}% | เขต{latestCase.district}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{latestCase.title}</h2>
                    <p className="mt-1 text-base font-medium text-emerald-800">
                      พิกัดมาตรฐาน: {latestCase.locationSummary}
                    </p>
                  </div>

                  {/* การ์ดตัวเลขงบประมาณที่ประหยัดได้ */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-emerald-50 p-4">
                      <p className="text-sm font-semibold text-emerald-900">
                        งบซ่อมผิวจราจรซ้ำที่ประหยัดได้
                      </p>
                      <p className="mt-1 text-3xl font-extrabold text-emerald-700">
                        {latestCase.financialImpactTHB.toLocaleString()} บาท
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-100 p-4">
                      <p className="text-sm font-semibold text-slate-700">
                        {latestCase.secondaryMetricLabel}
                      </p>
                      <p className="mt-1 text-3xl font-extrabold text-slate-900">
                        {latestCase.secondaryMetricValue}
                      </p>
                    </div>
                  </div>

                  {/* แสดงการทำงานจริงของสายพาน 4 ด่าน */}
                  <div>
                    <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-800">
                      <Layers className="h-5 w-5 text-emerald-700" />
                      หลักฐานการทำงานสายพาน AI 4 ด่าน (Live Pipeline Trace)
                    </h3>
                    <div className="space-y-2">
                      {latestCase.pipelineTrace.map((step) => (
                        <div
                          key={step.stageNumber}
                          className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{step.stageLabelTH}: </span>
                            <span className="text-slate-700">{step.summaryTH}</span>
                          </div>
                          <span className="ml-3 shrink-0 rounded bg-slate-200 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                            {step.durationMs} ms
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* เหตุผลและร่างหนังสือสั่งการ */}
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-slate-800">สรุปผลการตรวจสอบเชิงวิศวกรรม</h3>
                    <ul className="list-inside list-disc space-y-1 text-base text-slate-700">
                      {latestCase.aiReasoningBullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
                    <h4 className="text-sm font-bold text-slate-800">
                      ร่างหนังสือแจ้งสั่งการราชการ ({latestCase.responsibleBmaDept})
                    </h4>
                    <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
                      {latestCase.officialOrderDraft}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(latestCase.id, "APPROVED_ORDERED")}
                      className="flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-base font-bold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="h-5 w-5" />
                      อนุมัติออกคำสั่งประสานงาน / ยุบรวมแผนขุด
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(latestCase.id, "HOLD_FOR_SURVEY")}
                      className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      ชะลอเพื่อสั่งสำรวจผังภาคสนาม
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                  <ShieldAlert className="mb-3 h-12 w-12 text-slate-400" />
                  <p className="text-lg font-semibold text-slate-700">
                    พร้อมรับไฟล์ PDF หรือข้อความคำขออนุญาตขุดถนน
                  </p>
                  <p className="mt-1 max-w-md text-sm">
                    ระบบจะรันผ่าน 4 ด่านอัตโนมัติ: (1) OpenThai OCR + AI สกัดชื่อถนนพ้อง, (2)
                    ค้นทะเบียนถนนค้ำประกันสัญญาจริง กทม., (3) คำนวณระยะซ้อนทับและงบประหยัด, (4)
                    ตรวจความมั่นใจ & PDPA
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* แท็บที่ 2: ศูนย์สั่งการ กทม. */
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-600">จำนวนคำขอที่ตรวจแล้วทั้งหมด</p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">{cases.length} โครงการ</p>
              </div>
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm">
                <p className="text-sm font-semibold text-red-900">เคสวิกฤต (ชนประกันสัญญา / ซ้อนทับ)</p>
                <p className="mt-1 text-3xl font-extrabold text-red-700">{criticalCount} โครงการ</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
                <p className="text-sm font-semibold text-emerald-900">งบประมาณ กทม. ที่ปกป้องได้รวม</p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-700">
                  {totalSavedTHB.toLocaleString()} บาท
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-base">
                <thead className="bg-slate-100 text-sm font-bold text-slate-700">
                  <tr>
                    <th className="px-5 py-3.5">ความเร่งด่วน</th>
                    <th className="px-5 py-3.5">โครงการ / พิกัดสายทาง</th>
                    <th className="px-5 py-3.5">เขต</th>
                    <th className="px-5 py-3.5">งบที่ประหยัดได้</th>
                    <th className="px-5 py-3.5">สถานะสั่งการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {cases.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                        ยังไม่มีรายการคำขอที่ตรวจในรอบนี้ กรุณาอัปโหลดไฟล์ที่แท็บ 1 เพื่อเริ่มวิเคราะห์สด
                      </td>
                    </tr>
                  ) : (
                    cases.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                              URGENCY_BADGE[c.urgencyLevel].className
                            }`}
                          >
                            {c.urgencyLevel}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900">{c.title}</div>
                          <div className="text-sm text-slate-600">{c.locationSummary}</div>
                        </td>
                        <td className="px-5 py-4 font-medium">{c.district}</td>
                        <td className="px-5 py-4 font-bold text-emerald-700">
                          {c.financialImpactTHB.toLocaleString()} บาท
                        </td>
                        <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                          {c.workflowStatus}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
