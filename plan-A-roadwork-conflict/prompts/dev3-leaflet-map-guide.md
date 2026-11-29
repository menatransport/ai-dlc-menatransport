# โพยคำสั่ง Kiro สำหรับ Dev 3: สร้างแผนที่เส้นถนนกรุงเทพฯ (แบบ Street Map ไม่ใช้ดาวเทียม)

**เหตุผลที่แยกส่วนนี้ให้ Dev 3 กดสร้างสดด้วย Kiro หน้างานหลัง 10:05 น.:**
1. แพ็กเกจ `leaflet`, `@types/leaflet` และบรรทัด `import "leaflet/dist/leaflet.css"` ใน `layout.tsx` **ติดตั้งเตรียมไว้ในโครงเว็บให้เสร็จแล้ว 100%** (ไม่ต้องเสียเวลา `npm install` หน้างานและไม่ติดบั๊ก CSS)
2. พิกัดเวกเตอร์แนวถนนจริง (`osmCenterline`) และสี่แยกสำคัญอยู่ใน `src/data/bkk-road-corridors.json` และ `src/data/bkk-50-districts.json` เรียบร้อยแล้ว
3. การให้ **Dev 3** สั่ง Kiro สร้างไฟล์ `src/components/BangkokRoadMap.tsx` สดหลัง 10:00 น. ทำให้:
   - **ถูกกติกาขาวสะอาด 100%** (ไม่เสี่ยงถูกมองว่าเตรียมฟีเจอร์เฉพาะโจทย์เสร็จมาก่อน)
   - **ได้แต้ม UX/Design (10%) + มีประวัติการทำงานขึ้นใน Kiro Activity Log ของทีมชัดเจน**

---

## ข้อความก๊อปวางใน Kiro ของเครื่อง Dev 3 (บนกิ่ง `feat/ui` หลัง 10:05 น.)

```text
สร้างคอมโพเนนต์แผนที่เส้นถนนกรุงเทพมหานครแบบ Street Map (ไม่ใช้ภาพดาวเทียม) ในไฟล์ src/components/BangkokRoadMap.tsx และนำมาแสดงผลใน src/app/page.tsx ด้วย next/dynamic ({ ssr: false }) โดยมีรายละเอียดดังนี้:

1. ใช้ไลบรารี leaflet (ติดตั้งไว้ใน package.json และ import leaflet.css ไว้ใน layout.tsx แล้ว ห้ามรัน npm install เพิ่ม)
2. ใช้พื้นหลังแผนที่ถนนภาษาไทยฟรีของ OpenStreetMap โดยตรง (ไม่ต้องใช้ API Key 100% — ห้ามใช้ CARTO เพราะติด API Key):
   https://tile.openstreetmap.org/{z}/{x}/{y}.png
   ตั้งจุดกึ่งกลางเริ่มต้นที่กรุงเทพมหานคร [13.775, 100.575] zoom 11
3. วาดเส้นถนน (L.polyline) เฉพาะจากข้อมูลจริงที่ส่งเข้ามาผ่าน props cases: CaseRecord[] และ focusedCase?: CaseRecord | null (ห้ามใส่ข้อมูลผลลัพธ์จำลองล่วงหน้าเด็ดขาด):
   - จับคู่ roadworkDetails.canonicalRoadId กับรายการ osmCenterline ([lat, lng, km][] เส้นโค้งถนนจริงจาก OpenStreetMap) และ landmarksKm ใน src/data/bkk-road-corridors.json เพื่อหั่นช่วงพิกัดตามระยะ estimatedKmStart ถึง estimatedKmEnd ให้ทาบตรงเป๊ะทุกโค้งของถนน
   - แยกสีเส้นตาม urgencyLevel: CRITICAL = สีแดงสด (#dc2626), HIGH = สีส้ม (#f59e0b), NORMAL = สีเขียว (#16a34a), NEEDS_CLARIFICATION = สีเหลือง (#eab308)
   - หาก roadSide เป็น ODD_SOI_SIDE ให้ขยับเวกเตอร์ตั้งฉากกับแนวถนน +15 เมตร และหากเป็น EVEN_SOI_SIDE ให้ขยับ -15 เมตร เพื่อให้เห็นเส้นขนานสองฝั่งของถนนจริงชัดเจน
   - หากไม่ตรงกับถนนหลักใน bkk-road-corridors.json ให้ค้นหาพิกัดเขตจาก src/data/bkk-50-districts.json แล้วปัก L.circleMarker แทน
   - เมื่อมี focusedCase ใหม่เข้ามา ให้สั่ง map.flyToBounds ซูมไปยังช่วงถนนนั้นอัตโนมัติพร้อมเปิด Popup แสดงชื่อโครงการและงบซ่อมผิวจราจรที่ประหยัดได้

[STRICT FILE BOUNDARY — ห้ามฝ่าฝืนเด็ดขาด]:
แก้ไขเฉพาะไฟล์ src/components/BangkokRoadMap.tsx และ src/app/page.tsx เท่านั้น ห้ามแก้ไข globals.css, layout.tsx, package.json หรือไฟล์ของเพื่อนเด็ดขาด!
```
