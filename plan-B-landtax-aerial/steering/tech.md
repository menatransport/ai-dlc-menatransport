---
inclusion: always
---
# Technical Architecture & Vision Guardrails (Plan B: Land-Tax & Green Aerial X-Ray)

## 1. Tech Stack & Runtime
- **Framework**: Next.js (App Router) + TypeScript + Tailwind CSS + `lucide-react` รันบน `http://localhost:3000`
- **Multimodal Vision Adapter (`src/lib/ai/client.ts`)**:
  - รองรับการส่งรูปภาพ (JPEG/PNG/WebP base64) เข้าโมเดล Multimodal Vision (เช่น Amazon Bedrock Claude Sonnet / Nova Pro หรือ Gemini Vision API ผ่าน `.env.local`)
  - มีระบบย่อขนาดภาพฝั่ง Server/Client ไม่ให้เกิน 1.5 MB เพื่อความเร็วในการตอบสนองต่ำกว่า 6 วินาทีบนเวที

## 2. บังคับโครงสร้าง AI Orchestration 4 ด่าน (`src/lib/ai/orchestrator.ts`)
ห้ามเขียนแบบ Single API Call เด็ดขาด! ต้องรันผ่าน 4 ขั้นตอนเรียงลำดับเสมอ:
1. **Stage 1 — `analyzeLandCoverVision` (Pre-process + Vision AI Call #1)**:
   - ตรวจสอบไฟล์ภาพขาเข้า และเรียก Vision AI รอบที่ 1 เพื่อตรวจว่าเป็นภาพมุมสูงที่ดิน/ภาพหน้าแปลงอาคารจริงหรือไม่ (`isRelevant`)
   - ประเมินองค์ประกอบทางกายภาพเป็นเปอร์เซ็นต์รวม 100% (`canopyGreenPct`, `wildGrassPct`, `pavedParkingOrConcretePct`, `buildingRoofPct`), สังเกตหลักฐานเชิงพาณิชย์ (เช่น เส้นตีช่องจอดรถจำนวนมาก, ป้ายรับฝากรถ, โกดัง), และประเมินความชัดเจนของภาพ (`imageClarityScore` 0–100 เช่น มีเมฆบังหรือเงามืดหรือไม่)
2. **Stage 2 — `retrieveValuationAndTaxLaw` (Deterministic Code + Reference Lookup)**:
   - ค้นราคาประเมินที่ดินมาตรฐาน (บาท/ตร.ว.) ตามเขตและถนนจาก `src/data/reference/bkk-land-tax-reference.json`
   - คำนวณมูลค่าฐานภาษีของแปลงที่ดินด้วยโค้ดคณิตศาสตร์ที่แม่นยำ (`จำนวนตารางวารวม × ราคาประเมินบาทต่อตารางวา`) และดึงเกณฑ์กฎหมาย พ.ร.บ. ภาษีที่ดินฯ 2562 ของประเภทที่แจ้งไว้
3. **Stage 3 — `evaluateTaxMismatchAndGreenRisk` (Context-Aware AI Call #2)**:
   - ส่งผลวิเคราะห์ภาพจากด่าน 1 + มูลค่าที่ดินและข้อกฎหมายจากด่าน 2 เข้า AI รอบที่ 2
   - วินิจฉัยว่าการใช้ประโยชน์จริงเข้าข่ายผิดประเภทจากที่ยื่นไว้หรือไม่ คำนวณภาษีเดิมเทียบภาษีที่ควรจัดเก็บจริง (ส่วนต่างรายได้ กทม. บาท/ปี), ประเมินดัชนีพื้นที่สีเขียว/ความเสี่ยงที่ดินรกร้าง และร่างบันทึกแจ้งเจ้าหน้าที่ฝ่ายรายได้เขตลงสำรวจตามมาตรา 30/32
4. **Stage 4 — `applyLegalAndConfidenceGuardrails` (Post-process Guardrail)**:
   - หาก `imageClarityScore < 60` (ภาพมืด เมฆบัง หรือมุมภาพแคบเกินไป) บังคับเปลี่ยนสถานะเป็น `FIELD_SURVEY_REQUIRED` ห้ามสรุปเรียกเก็บภาษีเพิ่มทันที
   - ตรวจสอบความถูกต้องของตัวเลขภาษีไม่ให้คลาดเคลื่อน และแสดงป้ายกำกับแหล่งที่มาของข้อมูลอ้างอิงอย่างโปร่งใส

## 3. เสถียรภาพและการรับมือ Edge Case
- ห้าม hardcode ผลทำนาย AI ล่วงหน้าเด็ดขาด
- ใช้ Timeout 15 วินาที + Auto-Retry ไปยังโมเดลสำรองความเร็วสูงหากโมเดลหลักช้า และแสดงข้อความภาษาไทยสุภาพเมื่อผู้ใช้ส่งภาพที่ไม่ใช่แปลงที่ดิน/อาคาร
