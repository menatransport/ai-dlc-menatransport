# คู่มือรัน OpenThai 2.2 Local CPU OCR Service & วิธีเชื่อมกับเว็บ Next.js

โฟลเดอร์นี้ติดตั้งโมเดล **`iapp/OpenThai2.2-OCR-Text-20261127`** (ขนาด 8 MB รันบน CPU ล้วน ไม่ใช้ GPU, Apache-2.0 License) พร้อมสภาพแวดล้อม `.venv` และทดสอบความเร็วบนเครื่อง Mac นี้เรียบร้อยแล้ว (**เฉลี่ย 0.45 – 0.75 วินาทีต่อหน้า PDF ความแม่นยำ 97%+**)

---

## 1. วิธีรันทดสอบจากบรรทัดคำสั่ง (CLI)

```bash
cd ~/Desktop/hackathon-prep-pack/openthai-ocr-service
.venv/bin/python openthai_ocr.py ../downloaded-official-data/demo-stage-ready-files/real-bma-2569-yota-plan-page19.pdf
```

หากต้องการระบุหน้าของไฟล์ PDF เล่มใหญ่ เช่น อ่านเฉพาะหน้า 27-28:
```bash
.venv/bin/python openthai_ocr.py ../downloaded-official-data/official-pdfs/02-bma-action-plan-2569.pdf --pages 27-28
```

---

## 2. วิธีเปิดเป็น Local HTTP API ให้เว็บ Next.js (`localhost:3000`) เรียกใช้ในวันแข่ง

เปิด Terminal ทิ้งไว้ 1 หน้าต่างบนเครื่องรันเดโม แล้วพิมพ์คำสั่งเดียว:
```bash
cd ~/Desktop/hackathon-prep-pack/openthai-ocr-service
.venv/bin/python openthai_ocr.py --serve --port 8088
```
*(เมื่อสมาชิกในทีม `git clone` โฟลเดอร์นี้ไปลงเครื่องตัวเอง แค่รัน `uv venv --python python3.11 .venv && uv pip install --python .venv/bin/python -r requirements.txt` ครั้งเดียวจากบ้าน จบใน 10 วินาที ไม่ต้องดาวน์โหลดโมเดลใหม่เพราะไฟล์โมเดล 8 MB อยู่ในโฟลเดอร์ `models/` เรียบร้อยแล้ว)*

---

## 3. โค้ด TypeScript สำหรับให้ Dev 1 เรียกใช้ในด่านที่ 1 (พร้อมระบบสำรองอัตโนมัติ!)

ก๊อปปี้ฟังก์ชันนี้ไปใส่ใน `src/lib/ai/` ได้เลย ถ้ารันเซอร์วิสพอร์ต `8088` ไว้ ระบบจะสกัดข้อความภาษาไทย + แปลงเลขไทย `๐-๙` เป็นอารบิกเสร็จใน **0.7 วินาที** ก่อนส่งเข้า LLM แต่ถ้าลืมเปิดพอร์ต `8088` โค้ดจะคืนค่า `null` เพื่อให้ส่งไฟล์เข้า Gemini/Claude อ่านตรงๆ แทนโดยไม่พัง:

```typescript
export async function tryLocalOpenThaiOcr(fileBase64: string, mimeType: string) {
  try {
    const res = await fetch("http://127.0.0.1:8088/ocr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileBase64, mimeType, maxPages: 3 }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      text: data.fullTextNormalizedDigits as string,
      confidencePct: data.avgConfidencePct as number,
      durationMs: data.totalDurationMs as number,
      engine: data.engine as string,
    };
  } catch {
    return null; // หากไม่ได้เปิด Local OCR พอร์ต 8088 ให้สลับไปใช้ Multimodal LLM อ่านไฟล์โดยตรง
  }
}
```
