# คู่มือและแม่แบบ `README.md` ระดับชนะเลิศ (ส่งขึ้น GitHub ก่อน 11:50 น. รับกรรมการส่องเที่ยง!)

## ส่วนที่ 1: Guideline — `README.md` ที่ดีในการแข่งครั้งนี้ "ต้องมี 6 หัวข้ออะไรบ้าง" เพื่อให้ได้แต้มเต็ม?

จากคู่มือการแข่งขัน (กรรมการจะเริ่มเข้ามาอ่าน GitHub Pre-read ช่วง **12:00–13:00 น.** ก่อนเราขึ้นพูดบนเวที!) หน้า `README.md` ที่ดีต้องอ่านจบเข้าใจใน **60 วินาที** และมีครบ 6 ส่วนนี้ห้ามขาด:

1. **The Real Bangkok Pain Point & Why AI is Mandatory (ปัญหาจริง กทม. และทำไมไม่ใช้ AI ไม่ได้)**
   - บอกชัดๆ ว่าแก้ปัญหา "ปูเสร็จทุบ กลบเสร็จขุดใหม่" และ "ผ่าถนนติดค้ำประกันสัญญา 2 ปี" ข้าม 7 หน่วยงานเจ้าภาพถนนใน กทม.
   - อธิบายว่าทำไม `SQL / Keyword Search` ธรรมดาทำไม่ได้ (เพราะใบคำขอเป็น PDF ภาษาไทย เลขไทย เรียกชื่อถนนและจุดสังเกตคนละภาษา เช่น *"เลียบด่วน หน้าอีสต์วิลล์"* vs *"ถนนประดิษฐ์มนูธรรม ซอย 15"*)
2. **Extra Requirement Alignment (ตอบโจทย์เสริมที่ประกาศตอน 09:45 น.)**
   - มีกล่องไฮไลต์บอกกรรมการเลยว่า โจทย์ขยายเพิ่มหน้างานเช้านี้ เราออกแบบฟีเจอร์ไหนมารองรับตรงจุดไหน!
3. **4-Stage Hybrid AI Architecture Diagram (ผังสายพาน AI 4 ด่าน — โกยแต้มหมวด 25% เต็มๆ)**
   - วางโค้ดแผนภาพ `mermaid` (GitHub วาดเป็นกล่องลูกศรสวยอัตโนมัติ!) โชว์ให้เห็นชัดว่าไม่ใช่ Single API Call แต่มี:
     `OpenThai 2.2 Local CPU OCR -> Stage 1 AI Entity & Alias Normalization -> Stage 2 Deterministic BMA 93-Project & Warranty Lookup -> Stage 3 Conflict & Joint-Trench Reasoning -> Stage 4 PDPA & Confidence Guardrail`
4. **Data Integrity & Open Data Sources Declaration (ประกาศความโปร่งใสของข้อมูล — กันโดนตัดสิทธิ์ 100%!)**
   - แยกชัดเจนว่า:
     - **Static Reference Data** มาจากข้อมูลเปิดของจริงของ กทม. (`data.bangkok.go.th` และ `แผนปฏิบัติราชการ กทม. พ.ศ. 2569` รวม 93 โครงการจริง + ทะเบียนถนนและซอย 5,288 สาย)
     - **Zero Fabricated Outcome Data**: ทุกผลการวิเคราะห์ความซ้อนทับ คะแนนความเสี่ยง และร่างคำสั่งราชการ ประมวลผลสดจาก AI ในขณะรันจริง 100%
5. **Built with Kiro Spec-Driven Workflow (หลักฐานการใช้ Kiro by AWS)**
   - ชี้เป้าให้กรรมการคลิกเข้าไปดู `.kiro/steering/` และ `.kiro/specs/ai-orchestrator/` พร้อมไฟล์ `kiro-activity-log.json` ได้ทันที
6. **Quick Start Commands (วิธีรันใน 3 บรรทัด)**
   - บอกขั้นตอน `npm install`, ตั้งค่า `.env.local`, เปิดพอร์ต OCR (หรือรันโหมด Auto-Fallback) และ `npm run dev`

---

## ส่วนที่ 2: แม่แบบพร้อมก๊อปวางเป็นไฟล์ `README.md` ของทีม (ให้ Dev 2 เติมแค่ช่อง `[...]` ตอน 11:40 น.!)

```markdown
# BKK Roadwork & Utility Conflict X-Ray
**AI Skill Wars for Developer (30 Nov 2026) — Theme: AI FOR BANGKOK**
*(Civic Service Efficiency + Smart Mobility & Traffic + Urban Environment)*

ระบบผู้ช่วยเอ็กซเรย์และสกัดกั้น **การขุดถนนซ้ำซ้อนข้าม 7 หน่วยงานสาธารณูปโภค** และตรวจสอบ **ถนนในระยะค้ำประกันสัญญา 2 ปีของกรุงเทพมหานคร** แบบเชิงรุก *ก่อนออกใบอนุญาตขุดตัดเขตทาง*

---

## 1. ปัญหาจริงของกรุงเทพมหานครที่เราแก้ไข (The Real Bangkok Pain Point)

- **ประกันถนนขาด & ผิวถนนกลายเป็นลูกคลื่น**: เมื่อสำนักการโยธา กทม. ปูถนนใหม่ ผู้รับเหมาต้องค้ำประกันความชำรุด 2 ปีเต็ม แต่เมื่อหน่วยงานสาธารณูปโภคยื่นคำขอขุดเจาะเข้ามาทับช่วงถนนที่ยังติดประกัน ทำให้ประกันผู้รับเหมาสิ้นสุดลงและเกิดรอยปะซ่อมไม่เรียบ
- **ขุดซ้ำซาก ผลาญงบซ่อมผิวจราจรหลายเด้ง และรถติดเรื้อรัง**: เขตทางใน กทม. มีเจ้าภาพเกี่ยวข้องถึง **7 กลุ่มหลัก** (สำนักการโยธา, สำนักการระบายน้ำ, 50 สำนักงานเขต, กฟน., กปน., โทรคมนาคม NT/กสทช., รฟม., ท่อก๊าซ ปตท., และกรมทางหลวง/กทพ.) ซึ่งต่างยื่นแผนงานเป็นเอกสาร PDF ภาษาไทยแยกกัน
- **ทำไมโปรแกรมค้นหาทั่วไป (SQL / Ctrl+F) แก้ไม่ได้?**: เอกสารใบหนึ่งเขียน *"ถนนเลียบด่วนรามอินทรา หน้าเซ็นทรัลอีสต์วิลล์"* อีกใบเขียน *"ถนนประดิษฐ์มนูธรรม กม. 3.9 - 6.4"* หรืออ้างอิงชื่อวัดเทียบกับเลขซอย จึงจำเป็นต้องใช้ **Hybrid OCR + Multi-step LLM** ตีความพิกัดมาตรฐาน แยกฝั่งซอยเลขคี่/ซอยเลขคู่ และเทียบกับฐานข้อมูลโครงการจริงของ กทม.

---

## 2. การรองรับโจทย์ขยายเพิ่มหน้างาน (09:45 AM Extra Requirement Alignment)

- **[ให้ Dev 2 พิมพ์เติมเงื่อนไขโจทย์เสริมที่ประกาศตอน 09:45 น. ตรงนี้ 2-3 บรรทัด ว่าทีมออกแบบส่วนใดมารองรับ]**

---

## 3. สถาปัตยกรรม Hybrid Multi-Step AI Orchestration (4-Stage Pipeline)

ระบบไม่ได้ยิง Prompt เดียวจบ (No Single API Call) แต่แยกสายพานออกเป็น 4 ด่านชัดเจน เพื่อป้องกันอาการ AI สับสนบริบทและไม่ให้มั่วตัวเลขงบประมาณ:

```mermaid
flowchart LR
    PDF[PDF / ภาพคำขอขุดถนนภาษาไทย] --> OCR[Stage 1A: OpenThai 2.2 Local CPU OCR]
    OCR -->|ข้อความไทย + แปลงเลขไทย ๐-๙| S1[Stage 1B: LLM Entity & Road Alias Extractor]
    S1 -->|Canonical Road ID + ฝั่งซอยคี่/คู่| S2[Stage 2: Deterministic BMA Open Data Lookup]
    S2 -->|ถนนค้ำประกัน + 93 โครงการ กทม. 2569 + ไม้บรรทัด กม.| S3[Stage 3: LLM Conflict & Joint-Trench Synthesizer]
    S3 -->|สีความเสี่ยง + งบที่ประหยัดได้ + ร่างคำสั่ง| S4[Stage 4: Confidence & PDPA Masking Guardrail]
    S4 --> UI[Leaflet OSM Street Map & BMA Command Board]
```

1. **Stage 1A & 1B — Thai OCR & Entity Normalization**: สกัดอักษรไทยและเลขไทยด้วยโมเดล `OpenThai 2.2` บน CPU ความเร็ว 0.7 วินาที/หน้า (พร้อม Graceful Fallback สู่ Multimodal LLM) คัดกรองไฟล์ไม่เกี่ยวข้อง (`isRelevant`) แปลงชื่อถนนพ้องเป็นรหัสมาตรฐาน และแยกฝั่งถนน (ซอยเลขคี่ vs ซอยเลขคู่)
2. **Stage 2 — Deterministic BMA Reference Lookup (Zero Hallucination)**: ใช้โค้ดค้นตรงจากทะเบียนถนนค้ำประกันสัญญา ทะเบียนทางหลวงท้องถิ่น 5,288 สาย โครงการแผนปฏิบัติราชการ กทม. ปี 2569 จำนวน 93 โครงการ และไม้บรรทัดหลักกิโลเมตร (`Linear Referencing`)
3. **Stage 3 — Spatial-Temporal Conflict & Budget Reasoning**: วินิจฉัยแยกเป็น 4 กรณี (`WARRANTY_BREACH` สีแดงห้ามขุด, `JOINT_TRENCH_OPPORTUNITY` สีแดงบังคับขุดหลุมเดียวกันพร้อมคำนวณงบปูถนนที่ประหยัดได้ตามราคากลาง กทม., `OPPOSITE_SIDE_BOTTLENECK` สีส้มคนละฝั่งถนนห้ามปิดเลนพร้อมกัน, และ `NORMAL` สีเขียว) พร้อมร่างหนังสือสั่งการราชการ
4. **Stage 4 — Human-in-the-Loop & PDPA Guardrail**: หากเอกสารระบุพิกัดคลุมเครือ (`confidence < 60%`) ระบบบังคับเปลี่ยนสถานะเป็น `NEEDS_CLARIFICATION` (สีเหลือง) ทันที และเซนเซอร์เบอร์โทรศัพท์/เลขบัตรประชาชนอัตโนมัติ
5. **Data Network Effect (ยิ่งใช้ เมืองยิ่งฉลาดขึ้น)**: ทุกใบคำขอ PDF ที่ยื่นผ่านระบบจะถูกสกัดพิกัดสะสมเข้าเป็น *Living City Permit Graph* ทำให้เรดาร์ป้องกันการขุดซ้ำครอบคลุมแน่นหนาขึ้นทุกวันโดยไม่ต้องรื้อระบบไอทีเดิมข้ามหน่วยงาน

---

## 4. ความโปร่งใสด้านข้อมูลและแหล่งอ้างอิงจริง (Data Integrity Declaration)

- **Zero Fabricated Outcome Data**: ทุกผลลัพธ์ความซ้อนทับ คะแนนความรุนแรง และร่างคำสั่ง คำนวณสดจาก AI จริงตามไฟล์ที่ผู้ใช้อัปโหลด 100%
- **Official Static Reference Data (`src/data/`)**:
  1. `01-bma-road-under-warranty.csv` — ข้อมูลถนนในระยะค้ำประกันสัญญา สำนักการโยธา กทม. จาก `data.bangkok.go.th`
  2. `03-bma-road-bridge-tunnel-progress.csv` & `bma-2569-official-projects-db.json` — ข้อมูลโครงการก่อสร้างจริงและโครงการจาก *แผนปฏิบัติราชการกรุงเทพมหานคร ประจำปี พ.ศ. 2569* รวม 93 โครงการ
  3. `04-bma-yota-registered-roads-2026-11.csv` & `05-bma-district-registered-roads-2026-11.csv` — ทะเบียนถนนสายหลัก 663 ช่วง และซอยย่อย 50 เขต 4,625 สาย (อัปเดต พ.ย. 2569)
  4. `bkk-road-corridors.json` — พิกัดเวกเตอร์แนวถนนจริงจาก OpenStreetMap (`osmCenterline`), ชื่อถนนพ้อง และลำดับจุดสังเกตตามระยะ กม.

---

## 5. Kiro Spec-Driven Development

- **Steering Context**: `.kiro/steering/product.md`, `.kiro/steering/tech.md`, `.kiro/steering/domain-rules.md`
- **AI Orchestration Specs**: `.kiro/specs/`
- **Activity Log**: แนบไฟล์ `kiro-activity-log.json` ตามกติกาการแข่งขัน

---

## 6. วิธีติดตั้งและรันระบบ (Local Setup)

```bash
# 1. ติดตั้งแพ็กเกจและตั้งค่า API Key
npm install
cp .env.example .env.local

# 2. (ทางเลือก) เปิดเซิร์ฟเวอร์ Local OpenThai 2.2 CPU OCR พอร์ต 8088
python openthai_ocr.py --serve --port 8088

# 3. รันเว็บแอปพลิเคชันที่ http://localhost:3000
npm run dev
```
```
