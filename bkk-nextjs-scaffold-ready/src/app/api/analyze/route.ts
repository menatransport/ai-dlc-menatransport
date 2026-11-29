import { NextRequest, NextResponse } from "next/server";
import type { AnalyzeApiResponse, AnalyzeRequest } from "@/types/contract";

/**
 * POST /api/analyze
 * โครงรับคำขอตั้งต้น (Pre-built Boilerplate — ไม่มีคำตอบ AI ปลอมล่วงหน้า 100% ตามกติกา)
 * วันแข่งจริงหลัง 10:00 น. ให้ Dev 1 ใช้ Kiro Spec เชื่อมฟังก์ชันสายพาน AI 4 ด่านจาก src/lib/ai/ เข้าที่นี่
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as AnalyzeRequest | null;

  if (!body || (!body.rawText?.trim() && !body.fileBase64)) {
    const missingResp: AnalyzeApiResponse = {
      ok: false,
      errorCode: "MISSING_INPUT",
      userMessageTH: "กรุณาอัปโหลดไฟล์เอกสาร PDF/รูปภาพ หรือวางข้อความประกาศโครงการก่อนเริ่มวิเคราะห์",
    };
    return NextResponse.json(missingResp, { status: 400 });
  }

  const pendingAiResp: AnalyzeApiResponse = {
    ok: false,
    errorCode: "AI_PROVIDER_ERROR",
    userMessageTH:
      "โครงหน้าเว็บและ API พร้อมทำงานแล้ว! (รอเชื่อมต่อสมองกล AI 4 ด่านใน src/lib/ai/ ด้วย Kiro Spec ในวันแข่งขัน)",
  };
  return NextResponse.json(pendingAiResp, { status: 503 });
}
