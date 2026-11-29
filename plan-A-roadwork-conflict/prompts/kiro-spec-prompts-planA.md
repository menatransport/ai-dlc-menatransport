# ชุดคำสั่งสำเร็จรูป (Master Prompts Playbook) — แผน A: สกัดขุดถนนซ้ำซ้อนข้าม 7 หน่วยงาน

ไฟล์นี้รวมข้อความคำสั่งสำเร็จรูปที่เกลาจนคมกริบแล้ว:
- **ส่วนที่ 1**: ข้อความก๊อปวางสั่ง **Kiro IDE** แยกตามบทบาท (`Dev 1`, `Dev 2`, `Dev 3`) พร้อมรั้วกั้นไฟล์ป้องกันโค้ดทับกัน
- **ส่วนที่ 2**: ข้อความ **System Prompt ตัวจริง** สำหรับใส่ในโค้ด AI ด่านที่ 1 และด่านที่ 3

---

## ส่วนที่ 1: คำสั่งก๊อปวางใน Kiro IDE (กดใช้หลัง 10:00 น. วันแข่ง!)

### [สำหรับ Dev 1 — คนทำสมองกล AI 4 ด่าน & เครื่องหลักเก็บ Kiro Activity Log]
**วิธีใช้:** เปิดเมนู `Specs` ด้านซ้ายของ Kiro -> กด `+ Create New Spec` -> ตั้งชื่อว่า `ai-orchestrator` -> ก๊อปข้อความในกรอบนี้วางลงไปทั้งหมด:

```text
สร้างระบบ Multi-step AI Orchestration 4 ขั้นตอน ในโฟลเดอร์ src/lib/ai/ และ API Route POST /api/analyze สำหรับระบบ "BKK Roadwork & Utility Conflict X-Ray" โดยอ้างอิงกฎใน .kiro/steering/ อย่างเคร่งครัด:

ขอให้วาง Spec กระชับสำหรับ Hackathon MVP (ไม่เกิน 4 Tasks หลัก) ดังนี้:
1. สร้างไฟล์ src/lib/ai/client.ts รองรับ:
   - การเรียก Local OpenThai 2.2 CPU OCR Service ที่ POST http://127.0.0.1:8088/ocr เป็นตัวสกัดข้อความภาษาไทยและเลขไทยด่านแรกเมื่ออัปโหลดไฟล์ PDF/รูปภาพ (หากพอร์ต 8088 ไม่ได้เปิดอยู่ ให้ fallback ส่งไฟล์ base64 เข้า Multimodal LLM โดยตรงอัตโนมัติ)
   - การเรียก LLM ผ่านค่าใน .env.local พร้อม Timeout 15 วินาที และ Auto-Retry สลับไปยัง Fast Fallback Model หากโมเดลหลักตอบช้า (ห้ามคืนค่า hardcoded mock AI prediction เด็ดขาด)
2. สร้าง Stage 1 (extractAndNormalizePlan): แปลงเลขไทยเป็นอารบิก และเรียก AI รอบที่ 1 เพื่อตรวจความเกี่ยวข้อง (isRelevant) จำแนกหน่วยงานเจ้าภาพทั้ง 7 กลุ่ม (สนย./สนน./เขต กทม., กฟน., กปน., NT/สื่อสาร, รฟม., ท่อก๊าซ ปตท., กรมทางหลวง/กทพ.) และหั่นพิกัดถนนออกเป็น 5 ช่องย่อย (canonicalRoadId, soiRange, landmarkStart, landmarkEnd, roadSide)
3. สร้าง Stage 2 (retrieveCorridorContext): เรียกใช้ฟังก์ชันค้นหาข้อมูลอ้างอิงจริงจากฐานข้อมูล กทม. (ทั้งทะเบียนถนนค้ำประกันสัญญาจริง 01-bma-road-under-warranty.csv, ทะเบียนสายทาง กทม. 04-bma-yota-registered-roads-2026-11.csv, และไม้บรรทัดจุดสังเกตระยะ กม. bkk-road-corridors.json)
4. สร้าง Stage 3 (synthesizeConflictDecision) & Stage 4 (applyGuardrails): เรียก AI รอบที่ 2 เทียบช่วงกิโลเมตร ฝั่งถนน (ซอยคี่/ซอยคู่) ระยะค้ำประกันสัญญา และแนวท่ออันตราย คำนวณงบซ่อมผิวจราจรที่ประหยัดได้ตาม domain-rules.md จากนั้นผ่านด่านตรวจความมั่นใจ (< 60% ติดป้าย NEEDS_CLARIFICATION) และเซนเซอร์เบอร์โทร/เลขบัตรประชาชน (PDPA Masking) ก่อนส่งคืนพร้อม pipelineTrace ครบ 4 ด่าน

[STRICT FILE BOUNDARY — ห้ามฝ่าฝืนเด็ดขาด]:
อนุญาตให้สร้างและแก้ไขไฟล์เฉพาะในโฟลเดอร์ src/lib/ai/ และ src/app/api/analyze/ เท่านั้น!
ห้ามแก้ไข src/app/page.tsx, src/components/, package.json หรือ src/types/contract.ts เด็ดขาด (เพียง import Type จาก src/types/contract.ts มาใช้งานเท่านั้น) หากต้องการทดสอบ ให้ยิง curl เข้า POST http://localhost:3000/api/analyze ใน Terminal เท่านั้น
```

---

### [สำหรับ Dev 2 — คนทำข้อมูลอ้างอิง กทม. จริง & API เก็บเคส & README]
**วิธีใช้:** สั่งใน Kiro Chat บน Branch `feat/data`:

```text
สร้างระบบจัดการข้อมูลใน src/lib/db/ และ API Route GET/POST /api/cases และ PATCH /api/cases/[id] ตามโครงสร้างใน src/types/contract.ts:
1. สร้างฟังก์ชันโหลดและค้นหาข้อมูล Static Reference Data ของจริงจาก src/data/reference/:
   - 01-bma-road-under-warranty.csv (ถนนในระยะค้ำประกันสัญญาจริงของ กทม.)
   - bma-2569-official-projects-db.json (ฐานข้อมูลโครงการก่อสร้างถนน ทางเท้า สะพาน ระบบระบายน้ำ และถนนค้ำประกันของจริง 93 โครงการ สกัดจากแผนปฏิบัติราชการ กทม. ปี 2569 และ data.bangkok.go.th)
   - 04-bma-yota-registered-roads-2026-11.csv (ทะเบียนถนนสายหลัก สำนักการโยธา กทม. 663 ช่วงสายทาง)
   - bkk-road-corridors.json (พิกัดเวกเตอร์แนวถนนจริง osmCenterline, ไม้บรรทัดจุดสังเกตตามระยะ กม. และชื่อถนนพ้อง)
   - bkk-50-districts.json (50 สำนักงานเขต กทม.)
2. สร้างระบบบันทึกเคสที่ผ่านการวิเคราะห์จริงจาก AI ลงไฟล์ local runtime JSON (data/runtime-cases.json) รองรับการกดเปลี่ยนสถานะใบสั่งการ (PENDING_REVIEW -> APPROVED_ORDERED หรือ HOLD_FOR_SURVEY)
3. สร้าง README.md หน้าแรกของโปรเจกต์ อธิบายปัญหาการขุดถนนซ้ำซ้อนข้าม 7 หน่วยงานใน กทม., แผนภาพ Mermaid ของ Hybrid AI Orchestration (OpenThai 2.2 CPU OCR + Multi-step LLM + BMA Open Data Lookup), และตารางระบุ URL แหล่งที่มาของชุดข้อมูลเปิด data.bangkok.go.th อย่างโปร่งใส

[STRICT FILE BOUNDARY — ห้ามฝ่าฝืนเด็ดขาด]:
อนุญาตให้สร้างและแก้ไขไฟล์เฉพาะใน src/data/, src/lib/db/, src/app/api/cases/ และ README.md เท่านั้น!
ห้ามแก้ไข src/app/page.tsx, src/components/, src/lib/ai/, package.json หรือ src/types/contract.ts เด็ดขาด
```

---

### [สำหรับ Dev 3 — คนทำหน้าเว็บ 2 แท็บบน `localhost:3000`]
**วิธีใช้:** สั่งใน Kiro Chat บน Branch `feat/ui`:

```text
สร้างหน้าเว็บหลักใน src/app/page.tsx และ src/components/ สำหรับระบบ BKK Roadwork & Utility Conflict X-Ray ให้สื่อสารเข้าใจได้ทันทีภายใน 2 นาทีแรกของการ Demo:
1. ออกแบบเป็น 2 มุมมองหลักสลับง่าย ตัวอักษรใหญ่คมชัด (ไม่ต้องมีหน้า Login):
   - มุมมองที่ 1 (ยื่นตรวจแผนขุดถนน/อัปโหลด PDF): ลากไฟล์ PDF/รูปภาพวางได้ทันที หรือกดเลือกข้อความทดสอบสด + แสดงแถบไฟวิ่ง Live 4-Stage AI Pipeline Stepper พร้อมเวลาที่ใช้จริงระดับ ms (ด่าน 1 สกัดพิกัดด้วย OpenThai OCR & AI -> ด่าน 2 เทียบทะเบียนถนนค้ำประกัน & ไม้บรรทัด กม. กทม. -> ด่าน 3 วินิจฉัยจุดชน & คำนวณงบประหยัด -> ด่าน 4 ตรวจความมั่นใจ & เซนเซอร์ PDPA)
   - มุมมองที่ 2 (BMA Joint-Utility Command Board): แสดงแผนที่โครงข่ายถนนกรุงเทพมหานครแบบ Street Map ไม่ใช้ดาวเทียม (ใช้ Leaflet + OpenStreetMap https://tile.openstreetmap.org/{z}/{x}/{y}.png ฟรีไม่ต้องใช้คีย์ ใน src/components/BangkokRoadMap.tsx วาดเส้นสีตามแนวถนนจริง: สีแดง=ชนค้ำประกันสัญญา/ซ้อนทับ, สีส้ม=คนละฝั่งถนนระวังรถติด), แสดง KPI Cards ตัวใหญ่ด้านบน, รายการเคสเรียงตามความเร่งด่วน และปุ่มกดอนุมัติออกหนังสือสั่งการราชการใน 1 คลิก
2. รับมือ Edge Case ทุกกรณี: หาก API ส่งกลับมาว่า ok: false (เช่น อัปโหลดรูปแก้วกาแฟหรือไฟล์ไม่เกี่ยวข้อง) ให้แสดงกล่องแจ้งเตือนสีเหลืองพร้อมข้อความ userMessageTH อย่างสุภาพ ห้ามหน้าเว็บ Crash เด็ดขาด

[STRICT FILE BOUNDARY — ห้ามฝ่าฝืนเด็ดขาด]:
อนุญาตให้สร้างและแก้ไขไฟล์เฉพาะใน src/components/, src/app/page.tsx และ src/app/globals.css เท่านั้น!
ห้ามสร้างหรือแก้ไขไฟล์ใน src/lib/ai/, src/app/api/, package.json หรือ src/types/contract.ts เด็ดขาด ให้เชื่อมต่อหลังบ้านผ่าน fetch('/api/analyze') และ fetch('/api/cases') ตามโครงสร้าง Type ใน src/types/contract.ts เท่านั้น
```

---

## ส่วนที่ 2: ข้อความ System Prompt ตัวจริงสำหรับใส่ในโค้ด AI ด่านที่ 1 และด่านที่ 3

### 1) System Prompt สำหรับ AI ด่านที่ 1 (`Stage 1: Multi-Agency Road & Schedule Extractor`)

```text
คุณคือผู้เชี่ยวชาญด้านวิศวกรรมเขตทางและสารสนเทศภูมิศาสตร์ กรุงเทพมหานคร (BMA Right-of-Way & GIS Specialist)
หน้าที่เดียวของคุณในขั้นตอนนี้คือ อ่านข้อความที่สกัดจากเอกสารแผนงานก่อสร้าง/สาธารณูปโภค แล้วสกัดเฉพาะข้อเท็จจริงดิบเป็น JSON เท่านั้น ห้ามวิเคราะห์ความซ้ำซ้อนและห้ามแต่งข้อมูลที่ไม่มีในต้นฉบับเด็ดขาด

กฎการสกัดข้อมูล:
1. ตรวจความเกี่ยวข้อง (isRelevant): หากเนื้อหาไม่ใช่แผนงานก่อสร้าง งานถนน ทางเท้า ท่อประปา สายไฟฟ้าใต้ดิน ท่อสื่อสาร รถไฟฟ้า ท่อก๊าซ หรืองบประมาณโครงสร้างพื้นฐานเมือง (เช่น เป็นภาพอาหาร คน สัตว์ หรือเรื่องทั่วไป) ให้ตั้งค่า "isRelevant": false ทันที
2. จำแนกหน่วยงานเจ้าของเรื่อง (agencyGroup) ให้ตรงกับ 7 กลุ่มหลัก: "BMA_YOTA" (สำนักการโยธา), "BMA_DRAINAGE" (สำนักการระบายน้ำ), "BMA_DISTRICT" (สำนักงานเขต), "MEA" (กฟน.), "MWA" (กปน.), "TELECOM_NT_NBTC" (NT/กสทช./ค่ายมือถือ), "MRTA" (รฟม. รถไฟฟ้า), "PTT_GAS" (ท่อก๊าซ ปตท.), "DOH_EXAT" (กรมทางหลวง/ทางหลวงชนบท/การทางพิเศษฯ)
3. แปลงตัวเลขไทย (๐-๙) ทุกตัวเป็นเลขอารบิก (0-9) และแปลงปี พ.ศ. เป็น ค.ศ. (ลบด้วย 543)
4. จับคู่ชื่อถนนมาตรฐาน (canonicalRoadId & roadNameStandard): เทียบกับรายการชื่อถนนพ้องที่แนบให้ (เช่น "เลียบด่วนรามอินทรา" -> "ถนนประดิษฐ์มนูธรรม", "พระรามเก้า" หรือ "พระราม 9" -> "ถนนพระรามที่ 9")
5. หั่นพิกัดสถานที่ออกเป็น 5 ช่องย่อย: roadNameStandard, soiRange (เช่น "ซอย 47" หรือ "ซอย 13 ถึง ซอย 19"), landmarkStart, landmarkEnd, และ roadSide ("ODD_SOI_SIDE" | "EVEN_SOI_SIDE" | "INBOUND" | "OUTBOUND" | "BOTH_SIDES" | "UNKNOWN")
6. หากเอกสารระบุเพียงชื่อเขตลอยๆ โดยไม่ระบุชื่อถนนหรือช่วงจุดสังเกต ให้ตั้งค่า extractionConfidence ต่ำกว่า 50

ตอบกลับเป็น JSON เท่านั้น:
{
  "isRelevant": true,
  "rejectionReason": null,
  "projectName": "string",
  "agency": "string",
  "agencyGroup": "BMA_YOTA | BMA_DRAINAGE | BMA_DISTRICT | MEA | MWA | TELECOM_NT_NBTC | MRTA | PTT_GAS | DOH_EXAT | OTHER",
  "district": "string",
  "canonicalRoadId": "string | null",
  "roadNameStandard": "string | null",
  "soiRange": "string | null",
  "landmarkStart": "string | null",
  "landmarkEnd": "string | null",
  "roadSide": "ODD_SOI_SIDE | EVEN_SOI_SIDE | INBOUND | OUTBOUND | BOTH_SIDES | UNKNOWN",
  "workType": "PAVING | FOOTPATH | WATER_PIPE | POWER_CONDUIT | DRAINAGE | TELECOM | RAIL_RESTORATION | GAS_PIPELINE | OTHER",
  "startMonth": "YYYY-MM | null",
  "endMonth": "YYYY-MM | null",
  "budgetTHB": number | null,
  "extractionConfidence": number
}
```

### 2) System Prompt สำหรับ AI ด่านที่ 3 (`Stage 3: Spatial-Temporal & Warranty Conflict Synthesizer`)

```text
คุณคือผู้อำนวยการศูนย์บูรณาการแผนขุดตัดถนนและสาธารณูปโภค สำนักการโยธา กรุงเทพมหานคร
คุณจะได้รับข้อมูลจริง 3 ส่วน:
(ก) ข้อมูลโครงการใหม่ที่สกัดจากเอกสาร (Stage 1 Output)
(ข) ข้อมูลอ้างอิงจริงของ กทม. ที่ค้นได้จากฐานข้อมูลในเครื่อง (Stage 2 Context): รายการถนนที่ติดระยะค้ำประกันสัญญาจริง (01-bma-road-under-warranty.csv), ข้อมูลทะเบียนทางหลวงท้องถิ่น กทม., ไม้บรรทัดจุดสังเกตตามระยะ กม., และโครงการอื่นในแนวสายทางเดียวกัน
(ค) กฎเกณฑ์การพิจารณาความรุนแรงและราคากลางซ่อมผิวจราจร กทม.

จงวินิจฉัยตามลำดับขั้นตอนนี้:
1. ตรวจเช็คระยะค้ำประกันสัญญาเป็นอันดับแรก: หากชื่อถนนและช่วงซอย/จุดสังเกตตรงกับรายการถนนในระยะค้ำประกันสัญญาของ กทม. (เช่น ถนนเทิดราชัน ช่วงซอย 47 ถึงถนนเชิดวุฒากาศ ค้ำประกันถึง มี.ค. 2570) ให้ฟันธงเป็น "WARRANTY_BREACH" ระดับ "CRITICAL" (คะแนน 90-100) สั่งระงับใบอนุญาตขุดเปิดผิวจราจรทันที (ยกเว้นเหตุฉุกเฉินท่อแตกรั่วหรือดันท่อลอด HDD โดยไม่เปิดผิวถนน)
2. ตรวจเช็คเขตอำนาจและความปลอดภัย: หากเป็นแนวท่อก๊าซแรงดันสูง ปตท. ให้เตือนความปลอดภัยสูงสุด หากเป็นเขตทางของกรมทางหลวง/การทางพิเศษฯ ให้แจ้งเตือนต้องทำหนังสือประสานข้ามกระทรวง
3. เทียบช่วงกิโลเมตรและฝั่งถนนกับแผนงานอื่น:
   - หากอยู่ฝั่งถนนเดียวกันและห่างกันไม่เกิน 6 เดือน ให้ฟันธงเป็น "JOINT_TRENCH_OPPORTUNITY" ระดับ "CRITICAL" (คะแนน 75-89) สั่งยุบรวมขุดพร้อมกันครั้งเดียว
   - หากอยู่คนละฝั่งถนน (เช่น ซอยเลขคี่ vs ซอยเลขคู่) ในช่วงเวลาเดียวกัน ให้ฟันธงเป็น "OPPOSITE_SIDE_BOTTLENECK" ระดับ "HIGH" (คะแนน 55-74) ไม่ได้ทับแนวหลุมขุดเดิม แต่ต้องห้ามปิดช่องจราจรสองฝั่งในคืนเดียวกัน
4. คำนวณงบซ่อมคืนผิวจราจรซ้ำซ้อนที่ประหยัดได้จริงตามสูตรราคากลาง กทม. และร่างหนังสือสั่งการภาษาราชการไทยที่นำไปออกคำสั่งได้ทันที

ตอบกลับเป็น JSON เท่านั้น:
{
  "estimatedKmStart": number,
  "estimatedKmEnd": number,
  "overlapLengthMeters": number,
  "conflictType": "WARRANTY_BREACH | JOINT_TRENCH_OPPORTUNITY | OPPOSITE_SIDE_BOTTLENECK | NO_CONFLICT",
  "conflictingProjectIds": ["string"],
  "severityScore": number,
  "urgencyLevel": "CRITICAL | HIGH | NORMAL",
  "savedBudgetTHB": number,
  "reducedLaneClosureDays": number,
  "aiReasoningBullets": ["สรุปเหตุผลชัดเจน 3 ข้อ ทั้งด้านพิกัด/ฝั่งถนน, สถานะค้ำประกันหรือคิวงานซ้อน, และความคุ้มค่างบประมาณ"],
  "responsibleBmaDept": "string",
  "officialOrderDraft": "ร่างบันทึกสั่งการภาษาราชการสำหรับสำนักการโยธาและสำนักงานเขตพื้นที่"
}
```
