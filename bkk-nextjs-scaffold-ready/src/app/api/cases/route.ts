import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import type { CaseRecord, CaseWorkflowStatus } from "@/types/contract";

const CASES_FILE = path.join(process.cwd(), "src", "data", "runtime-cases.json");

function readCases(): CaseRecord[] {
  try {
    if (!fs.existsSync(CASES_FILE)) return [];
    const raw = fs.readFileSync(CASES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCases(cases: CaseRecord[]): void {
  fs.mkdirSync(path.dirname(CASES_FILE), { recursive: true });
  fs.writeFileSync(CASES_FILE, JSON.stringify(cases, null, 2), "utf-8");
}

export async function GET() {
  const cases = readCases();
  return NextResponse.json({ ok: true, cases });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as { id?: string; workflowStatus?: CaseWorkflowStatus };
    if (!body.id || !body.workflowStatus) {
      return NextResponse.json({ ok: false, message: "ข้อมูลอัปเดตสถานะไม่ครบถ้วน" }, { status: 400 });
    }
    const cases = readCases();
    const idx = cases.findIndex((c) => c.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ ok: false, message: "ไม่พบรหัสใบงานในระบบ" }, { status: 404 });
    }
    cases[idx] = { ...cases[idx], workflowStatus: body.workflowStatus };
    writeCases(cases);
    return NextResponse.json({ ok: true, caseRecord: cases[idx] });
  } catch {
    return NextResponse.json({ ok: false, message: "ไม่สามารถบันทึกสถานะได้" }, { status: 500 });
  }
}
