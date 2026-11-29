/**
 * src/types/contract.ts
 * ภาษากลางไฟล์เดียวของทั้งทีม (Single Source of Truth)
 * หลักการออกแบบ: "แกนกลางล็อกตายตัว (Strict Core) + ส่วนขยายยืดหยุ่นรับโจทย์หน้างาน (Flexible Domain Details)"
 * - Dev 1 (AI), Dev 2 (Data), และ Dev 3 (UI) ต้อง import Type จากไฟล์นี้เท่านั้น
 * - ห้ามแก้ชื่อฟิลด์ในส่วน Strict Core หลังเวลา 10:05 น. เพื่อป้องกันโค้ดพังตอนรวมร่าง
 */

// ============================================================================
// 1. ระดับความเร่งด่วนและสถานะใบงานมาตรฐาน (ใช้ร่วมกันทั้งหน้าบ้าน-หลังบ้าน)
// ============================================================================

export type UrgencyLevel =
  | "CRITICAL"            // สีแดง (75-100): ชนค้ำประกันสัญญา / ผิดประเภทชัดเจนมูลค่าสูง -> ต้องระงับหรือลงตรวจด่วน
  | "HIGH"                // สีส้ม (50-74): กระทบจราจรหรือก้ำกึ่งเกณฑ์ -> ต้องปรับแผนหรือตรวจรอบถัดไป
  | "NORMAL"              // สีเขียว (0-49): ไม่พบความซ้อนทับ / สอดคล้องตามเกณฑ์ปกติ
  | "NEEDS_CLARIFICATION"; // สีเหลือง: เอกสารระบุพิกัดไม่ชัด หรือภาพมีเมฆบัง (ความมั่นใจ < 60%) -> ห้ามฟันธงอัตโนมัติ

export type CaseWorkflowStatus =
  | "PENDING_REVIEW"      // รอเจ้าหน้าที่ กทม. พิจารณาบน Dashboard
  | "APPROVED_ORDERED"    // กดอนุมัติออกหนังสือสั่งการ/ยุบรวมแผนงานแล้ว
  | "HOLD_FOR_SURVEY";    // สั่งชะลอเพื่อส่งเจ้าหน้าที่เขตลงสำรวจภาคสนามเพิ่มเติม

// ============================================================================
// 2. ข้อมูลแสดงการทำงานจริงของสายพาน AI 4 ด่าน (โชว์บนหน้าเว็บเก็บคะแนนหมวด 2 เต็ม 25%)
// ============================================================================

export interface PipelineStageTrace {
  stageNumber: 1 | 2 | 3 | 4;
  stageKey: "EXTRACT" | "RETRIEVE" | "REASON" | "GUARDRAIL";
  stageLabelTH: string; // เช่น "ด่าน 1: สกัดและจัดมาตรฐานพิกัดถนน"
  status: "SUCCESS" | "WARNING" | "BLOCKED" | "SKIPPED";
  durationMs: number;   // เวลาที่ใช้จริงระดับมิลลิวินาที (พิสูจน์ว่ารันจริงสดๆ)
  summaryTH: string;    // สรุปสั้น 1 บรรทัดว่าด่านนี้ทำอะไรไป เช่น "จับคู่ถนนพระรามที่ 9 พบแผนงานเดิม 2 โครงการ"
}

// ============================================================================
// 3. ขาเข้า: ข้อมูลที่หน้าเว็บของ Dev 3 ส่งไปให้ POST /api/analyze ของ Dev 1
// ============================================================================

export interface AnalyzeRequest {
  inputMode: "TEXT" | "FILE";
  rawText?: string;          // ข้อความประกาศโครงการ หรือรายละเอียดเพิ่มเติม
  fileBase64?: string;       // ข้อมูลไฟล์ PDF หรือรูปภาพแปลงเป็น Base64 (ตัดคำนำหน้า data:... ออกแล้ว)
  fileMimeType?: string;     // เช่น "application/pdf", "image/jpeg", "image/png"
  fileName?: string;         // ชื่อไฟล์สำหรับแสดงผลอ้างอิง
  selectedDistrict?: string; // เขต กทม. (ถ้าผู้ใช้เลือกจาก Dropdown)

  // ช่องยืดหยุ่นสำหรับข้อมูลเสริมเฉพาะแผน หรือโจทย์ขยายเพิ่มตอน 09:45 น. (ไม่ต้องแก้โครงหลัก!)
  extraInputs?: {
    rai?: number;
    ngan?: number;
    sqWa?: number;
    declaredTaxType?: "AGRICULTURAL" | "RESIDENTIAL" | "COMMERCIAL" | "VACANT";
    roadZoneId?: string;
    [key: string]: string | number | boolean | undefined;
  };
}

// ============================================================================
// 4. ส่วนขยายรายละเอียดเฉพาะแผน (ใส่ตามแผนที่เลือกตอน 09:45 น.)
// ============================================================================

export interface RoadworkConflictDetails {
  agency: string;
  canonicalRoadId: string | null;
  roadNameStandard: string | null;
  soiRange: string | null;
  landmarkStart: string | null;
  landmarkEnd: string | null;
  roadSide: "ODD_SOI_SIDE" | "EVEN_SOI_SIDE" | "INBOUND" | "OUTBOUND" | "BOTH_SIDES" | "UNKNOWN";
  startMonth: string | null;
  endMonth: string | null;
  estimatedKmStart: number | null;
  estimatedKmEnd: number | null;
  overlapLengthMeters: number;
  conflictType: "WARRANTY_BREACH" | "JOINT_TRENCH_OPPORTUNITY" | "OPPOSITE_SIDE_BOTTLENECK" | "NO_CONFLICT";
  conflictingProjects: Array<{
    projectId: string;
    agency: string;
    title: string;
    kmStart: number;
    kmEnd: number;
    status: string;
  }>;
}

export interface LandTaxAerialDetails {
  totalSqWa: number;
  valuationPerSqWaTHB: number;
  totalLandValuationTHB: number;
  declaredTaxType: "AGRICULTURAL" | "RESIDENTIAL" | "COMMERCIAL" | "VACANT";
  suspectedActualType: "AGRICULTURAL" | "RESIDENTIAL" | "COMMERCIAL" | "VACANT";
  canopyGreenPct: number;
  wildGrassOrVacantPct: number;
  concreteOrParkingPct: number;
  buildingStructurePct: number;
  commercialIndicators: string[];
  environmentalRiskNote: string;
}

// ============================================================================
// 5. ขาออกมาตรฐาน: 1 เคสที่ผ่านสายพาน 4 ด่านเสร็จสมบูรณ์ (บันทึกลง DB และโชว์บน Dashboard)
// ============================================================================

export interface CaseRecord {
  id: string;                        // เช่น "CASE-20261130-001"
  createdAt: string;                 // ISO Timestamp
  title: string;                     // หัวข้อเคสอ่านเข้าใจง่ายในบรรทัดเดียว
  district: string;                  // เขตใน กทม.
  locationSummary: string;           // สรุปพิกัด เช่น "ถ.พระรามที่ 9 (ฝั่งซอยคี่ กม. 1.6 - 2.3)"

  urgencyLevel: UrgencyLevel;        // สีป้ายความเร่งด่วน (แดง / ส้ม / เขียว / เหลือง)
  severityScore: number;             // คะแนนความสำคัญ 0 - 100
  confidenceScore: number;           // ความมั่นใจของ AI 0 - 100 (< 60 บังคับติดป้ายตรวจซ้ำ)

  // ตัวเลข KPI หลักสำหรับเอาไปบวกโชว์การ์ดใหญ่ด้านบนจอ
  financialImpactTHB: number;        // งบซ่อมซ้ำที่ประหยัดได้ (บาท) หรือ ภาษีที่คาดว่าจะเก็บเพิ่มได้ (บาท/ปี)
  secondaryMetricLabel: string;      // เช่น "ลดวันปิดช่องจราจร" หรือ "พื้นที่สีเขียวซับน้ำจริง"
  secondaryMetricValue: string;      // เช่น "45 วัน" หรือ "12%"

  aiReasoningBullets: string[];      // เหตุผลวิเคราะห์ 3 ข้อสั้นๆ ชัดเจน
  referenceSourcesUsed: string[];    // ระบุแหล่งข้อมูลจริง กทม. ที่ด่าน 2 ดึงมาใช้ (โปร่งใสตามกฎข้อ 1.4)
  responsibleBmaDept: string;        // สำนัก/สำนักงานเขตที่รับผิดชอบ
  officialOrderDraft: string;        // ร่างบันทึกสั่งการภาษาราชการพร้อมกดอนุมัติ
  workflowStatus: CaseWorkflowStatus;

  pipelineTrace: PipelineStageTrace[]; // ประวัติการทำงานครบทั้ง 4 ด่าน

  // รายละเอียดเชิงลึกตามแผนที่เลือก + ช่องรับโจทย์เสริมหน้างาน 09:45 น.
  roadworkDetails?: RoadworkConflictDetails;
  landTaxDetails?: LandTaxAerialDetails;
  extraRequirementResult?: Record<string, unknown>;
}

// ============================================================================
// 6. รูปแบบการตอบกลับของ API POST /api/analyze (รองรับทั้งสำเร็จ และดัก Error สวยงาม!)
// ============================================================================

export type AnalyzeApiResponse =
  | {
      ok: true;
      caseRecord: CaseRecord;
    }
  | {
      ok: false;
      errorCode: "IRRELEVANT_INPUT" | "MISSING_INPUT" | "AI_PROVIDER_ERROR";
      userMessageTH: string;               // ข้อความภาษาไทยสุภาพสำหรับโชว์กล่องแจ้งเตือนบนหน้าเว็บ (ห้ามโชว์ Raw Error!)
      pipelineTrace?: PipelineStageTrace[]; // โชว์ว่าถูกสกัดกั้นที่ด่านที่ 1 เรียบร้อยแล้ว
    };
