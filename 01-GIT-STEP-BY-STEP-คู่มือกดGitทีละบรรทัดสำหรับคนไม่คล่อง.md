# คู่มือกด Git ทีละบรรทัดสำหรับวันแข่งขัน (ฉบับเข้าใจง่าย ป้องกันโค้ดชนกัน 100%)
**สำหรับสมาชิกทั้งทีม (PM, Dev 1, Dev 2, Dev 3) — วันจันทร์ที่ 30 พ.ย. 2569**

เอกสารนี้สรุปคำสั่ง Git ที่ใช้จริงในวันแข่งขันแบบเรียงตามเวลา ใช้เพียงคำสั่งพื้นฐาน `git status`, `git add`, `git commit`, `git push` คู่กับการแยกกิ่งรายคนเพื่อให้ทำงานพร้อมกัน 3 เครื่องโดยไม่เกิดโค้ดทับกัน

---

## 1. หลักการแบ่งงานบน Git ใน 30 วินาที

เรามีแฟ้มหลักส่วนกลางบน GitHub ชื่อ **`main`**:
1. เวลา **10:05 น.** ส่งโครงเว็บตั้งต้นขึ้น `main` ให้เสร็จก่อน
2. เวลา **10:06 น.** แยกกิ่งทำงานคนละเล่ม ไม่แตะไฟล์ข้ามเขตกัน:
   - **Dev 1** ใช้กิ่ง `feat/ai` (แตะเฉพาะ `.kiro`, `src/lib/ai`, `src/app/api/analyze`)
   - **Dev 2** ใช้กิ่ง `feat/data` (แตะเฉพาะ `src/data`, `src/lib/db`, `src/app/api/cases`, `README.md`)
   - **Dev 3** ใช้กิ่ง `feat/ui` (แตะเฉพาะ `src/components`, `src/app/page.tsx`, `src/app/globals.css`)
   - **PM** โฟกัสทำสไลด์ 8 หน้าเนื้อหา คุมเงื่อนไขโจทย์เสริม และทดสอบระบบหน้าจอ (หากต้องแก้ข้อความใน `README.md` หรือ `steering` ให้ส่งข้อความให้ Dev 2 หรือ Dev 1 Push ขึ้นจากกิ่งของตน จะได้ไม่ต้องสลับ Git หลายเครื่อง)

---

## 2. กฎเหล็ก 2 ข้อห้ามฝ่าฝืน

1. **ห้ามสร้าง GitHub Repo สำหรับส่งงานแข่ง หรือ Commit แรกก่อนเวลา `09:45 น.` ของวันจันทร์ที่ 30 พ.ย. เด็ดขาด** (กติกาตัดสิทธิ์ทันที และห้ามเอา `.git` ของโฟลเดอร์ซ้อมเตรียมทีมไปใช้ต่อ ให้สร้างโฟลเดอร์ใหม่ตามคำสั่งด้านล่าง)
2. **ห้ามพิมพ์ `git add .` (ที่มีจุดข้างหลัง)**
   - ให้พิมพ์ระบุชื่อโฟลเดอร์ของตัวเองแทนจุดเสมอ เช่น `git add src/lib/ai` เพื่อป้องกันไฟล์ `.env.local` หรือไฟล์นอกเขตหลุดติดขึ้นไปชนกับของเพื่อน

---

## 3. โพยคำสั่งก๊อปวางตามเวลาจริง

### ช่วงที่ 1: เวลา `10:00 – 10:05 น.` — สร้าง Repo ใหม่ของงานแข่ง (ทำที่เครื่อง Dev 1 เครื่องเดียว)

1. เข้าเว็บ `github.com` -> กด **`New repository`**
   - ตั้งชื่อใหม่ เช่น `bkk-ai-skillwars-2026`
   - เลือกเป็น **`Public`** (ไม่ต้องติ๊กสร้าง README ล่วงหน้า) แล้วกด **`Create repository`**
2. เปิด Terminal บนเครื่อง **Dev 1** แล้วรันทีละบรรทัด:

```bash
# 1. ก๊อปเฉพาะโฟลเดอร์โครงเว็บตั้งต้น ออกไปเป็นโฟลเดอร์ใหม่เอี่ยมสำหรับวันแข่ง
cp -Rc ~/Desktop/hackathon-prep-pack/bkk-nextjs-scaffold-ready ~/Desktop/bkk-ai-skillwars-2026

# 2. เข้าไปในโฟลเดอร์งานแข่ง (เช็คให้ชัวร์ว่าไม่มี .git เก่าติดมา)
cd ~/Desktop/bkk-ai-skillwars-2026
rm -rf .git

# 3. สร้างโฟลเดอร์ .kiro/steering และก๊อปไฟล์กฎของแผนที่เลือกเข้าไป
mkdir -p .kiro/steering
cp ~/Desktop/hackathon-prep-pack/plan-A-roadwork-conflict/steering/*.md .kiro/steering/

# 4. เริ่มต้น Git ใหม่หลังเวลา 09:45 น.
git init
git branch -M main

# 5. ตรวจสอบสถานะและส่งโครงตั้งต้นขึ้น main ครั้งแรก
git status
git add package.json package-lock.json tsconfig.json next.config.ts tailwind.config.ts postcss.config.mjs .gitignore .env.example src .kiro
git commit -m "chore: initial project scaffold and BMA open data references"

# 6. ผูกลิงก์กับ GitHub Repo ใหม่ที่เพิ่งสร้าง (เลือกแท็บ SSH ใช้ลิงก์ที่ขึ้นต้นด้วย git@github.com:... จะไม่ต้องกรอกรหัสผ่าน!)
git remote add origin git@github.com:<ชื่อบัญชี>/<ชื่อ_REPO_งานแข่ง>.git
git push -u origin main
```

---

### ช่วงที่ 2: เวลา `10:06 น.` — แยกกิ่งทำงานทั้ง 3 เครื่อง

- **เครื่อง Dev 1:**
```bash
git checkout -b feat/ai
```

- **เครื่อง Dev 2:**
```bash
cd ~/Desktop
git clone https://github.com/<ชื่อบัญชี>/<ชื่อ_REPO_งานแข่ง>.git bkk-ai-skillwars-2026
cd bkk-ai-skillwars-2026
npm install
git checkout -b feat/data
```

- **เครื่อง Dev 3 (เครื่องหลักสำหรับเสียบสาย HDMI บนเวที):**
```bash
cd ~/Desktop
git clone https://github.com/<ชื่อบัญชี>/<ชื่อ_REPO_งานแข่ง>.git bkk-ai-skillwars-2026
cd bkk-ai-skillwars-2026
npm install
git checkout -b feat/ui
```

*(แต่ละเครื่องสร้างไฟล์ `.env.local` ใส่ API Key ในเครื่องตัวเองได้เลย ไฟล์ `.gitignore` บล็อก `.env.local` ไว้ให้แล้ว)*

---

### ช่วงที่ 3: เวลา `10:15 – 11:55 น.` — คำสั่งเซฟงานขึ้น GitHub ระหว่างพัฒนา

- **สำหรับ Dev 1 (`feat/ai`):**
```bash
git status
git add .kiro src/lib/ai src/app/api/analyze
git commit -m "feat(ai): implement 4-stage BMA conflict orchestrator"
git push -u origin feat/ai
```

- **สำหรับ Dev 2 (`feat/data`):**
```bash
git status
git add src/data src/lib/db src/app/api/cases README.md
git commit -m "feat(data): add BMA project lookup and project README"
git push -u origin feat/data
```
*(เวลา **11:50 น.**: ให้ Dev 2 เปิดหน้าเว็บ GitHub กดปุ่มสีเขียว **`Compare & pull request`** ของกิ่ง `feat/data` -> กด **`Merge pull request`** เพื่อให้หน้า `README.md` ขึ้นโชว์บน `main` ทันรอบกรรมการเข้ามาอ่านตอนเที่ยง)*

- **สำหรับ Dev 3 (`feat/ui`):**
```bash
git status
git add src/components src/app/page.tsx src/app/globals.css
git commit -m "feat(ui): build BMA command center UI and Leaflet street map"
git push -u origin feat/ui
```

---

### ช่วงที่ 4: เวลา `12:00 น.` — รวมโค้ดทั้ง 3 กิ่งเข้าเครื่องพรีเซนต์

1. เปิดหน้าเว็บ GitHub ของทีม -> กดปุ่มสีเขียว **`Compare & pull request`** -> **`Create pull request`** -> **`Merge pull request`** -> **`Confirm merge`** จนครบทั้ง `feat/ai`, `feat/data`, และ `feat/ui`
2. ที่ **เครื่อง Dev 3 (เครื่องขึ้นเวที)** รันคำสั่งดึงโค้ดฉบับรวมร่างลงมาทดสอบสด:

```bash
git checkout main
git pull origin main
npm run dev
```

---

## 4. คำสั่งแก้ไขฉุกเฉินที่ใช้บ่อย

- **เผลอแก้ไขไฟล์ของเพื่อนนอกเขตตัวเอง และต้องการคืนค่าไฟล์นั้นกลับเหมือนเดิม:**
  ```bash
  git checkout -- <พาธไฟล์ที่ต้องการคืนค่า>
  ```
- **ตรวจสอบว่ามีไฟล์อะไรเปลี่ยนบ้าง (และเช็คว่าไม่มี `.env.local` ติดมา):**
  ```bash
  git status
  ```
