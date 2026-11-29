/**
 * src/types/contract.ts
 * ภาษากลางไฟล์เดียวของทั้งทีม (Single Source of Truth)
 * หลักการออกแบบ: "แกนกลางล็อกตายตัว (Strict Core) + ส่วนขยายยืดหยุ่นรับโจทย์หน้างาน (Flexible Domain Details)"
 * - Dev 1 (AI), Dev 2 (Data), และ Dev 3 (UI) ต้อง import Type จากไฟล์นี้เท่านั้น
 * - ห้ามแก้ชื่อฟิลด์ในส่วน Strict Core หลังเวลา 10:05 น. เพื่อป้องกันโค้ดพังตอนรวมร่าง
 */

export type UrgencyLevel =
  | "CRITICAL"            // สีแดง (75-100): ชนค้ำประกันสัญญา / ผิดประเภทชัดเจนมูลค่าสูง -> ต้องระงับหรือลงตรวจด่วน
  | "HIGH"                // สีส้ม (50-74): กระทบจราจรหรือก้ำกึ่งเกณฑ์ -> ต้องปรับแผนหรือตรวจรอบถัดไป
  | "NORMAL"              // สีเขียว (0-49): ไม่พบความซ้อนทับ / สอดคล้องตามเกณฑ์ปกติ
  | "NEEDS_CLARIFICATION"; // สีเหลือง: เอกสารระบุพิกัดไม่ชัด หรือภาพมีเมฆบัง (ความมั่นใจ < 60%) -> ห้ามฟันธงอัตโนมัติ

export type CaseWorkflowStatus =
  | "PENDING_REVIEW"      // รอเจ้าหน้าที่ กทม. พิจารณาบน Dashboard
  | "APPROVED_ORDERED"    // กดอนุมัติออกหนังสือสั่งการ/ยุบรวมแผนงานแล้ว
  | "HOLD_FOR_SURVEY";    // สั่งชะลอเพื่อส่งเจ้าหน้าที่เขตลงสำรวจภาคสนามเพิ่มเติม

export interface PipelineStageTrace {
  stageNumber: 1 | 2 | 3 | 4;
  stageKey: "EXTRACT" | "RETRIEVE" | "REASON" | "GUARDRAIL";
  stageLabelTH: string;
  status: "SUCCESS" | "WARNING" | "BLOCKED" | "SKIPPED";
  durationMs: number;
  summaryTH: string;
}

export interface AnalyzeRequest {
  inputMode: "TEXT" | "FILE";
  rawText?: string;
  fileBase64?: string;
  fileMimeType?: string;
  fileName?: string;
  selectedDistrict?: string;
  extraInputs?: {
    rai?: number;
    ngan?: number;
    sqWa?: number;
    declaredTaxType?: "AGRICULTURAL" | "RESIDENTIAL" | "COMMERCIAL" | "VACANT";
    roadZoneId?: string;
    [key: string]: string | number | boolean | undefined;
  };
}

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

export interface CaseRecord {
  id: string;
  createdAt: string;
  title: string;
  district: string;
  locationSummary: string;
  urgencyLevel: UrgencyLevel;
  severityScore: number;
  confidenceScore: number;
  financialImpactTHB: number;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  aiReasoningBullets: string[];
  referenceSourcesUsed: string[];
  responsibleBmaDept: string;
  officialOrderDraft: string;
  workflowStatus: CaseWorkflowStatus;
  pipelineTrace: PipelineStageTrace[];
  roadworkDetails?: RoadworkConflictDetails;
  landTaxDetails?: LandTaxAerialDetails;
  extraRequirementResult?: Record<string, unknown>;
}

export type AnalyzeApiResponse =
  | {
      ok: true;
      caseRecord: CaseRecord;
    }
  | {
      ok: false;
      errorCode: "IRRELEVANT_INPUT" | "MISSING_INPUT" | "AI_PROVIDER_ERROR";
      userMessageTH: string;
      pipelineTrace?: PipelineStageTrace[];
    };
