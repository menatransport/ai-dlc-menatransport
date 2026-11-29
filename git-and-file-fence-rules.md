# กฎเหล็กล้อมรั้ว Kiro & วิธีใช้ Git ไม่ให้โค้ดทับกัน 100% (Zero Merge Conflict Playbook)
**สำหรับ Dev 1, Dev 2, และ Dev 3 อ่านร่วมกันก่อนเริ่มเวลา 10:00 น.**

ปัญหาอันดับ 1 ที่ทำให้ทีมแข่งพังตอนเที่ยง คือการสั่ง AI กว้างๆ แล้ว AI ของทุกคนหวังดีแอบไปแก้ `src/app/page.tsx`, `package.json`, และ `src/types/contract.ts` ซ้ำกันจนเกิด Git Conflict แก้ไม่ทัน!
ให้ทำตาม **กฎรั้วกั้นเขต 3 ชั้น** นี้อย่างเคร่งครัด จะไม่มีวันเกิดโค้ดทับกันเลยแม้แต่บรรทัดเดียว:

---

## ชั้นที่ 1: ล็อก "ไฟล์ส่วนกลาง 3 ไฟล์" ให้จบตั้งแต่ Commit แรกตอน 10:05 น. (แล้วห้ามใครแก้อีก!)

ตอนเวลา 10:00 – 10:05 น. ให้ล้อมวงตกลงและ Push ไฟล์กลาง 3 ไฟล์นี้ขึ้น Branch `main` ให้เสร็จก่อนแยกย้าย:
1. **`package.json`** — ลง Library ที่ต้องใช้ทั้งหมดตั้งแต่ต้น (`lucide-react`, `@google/genai` หรือ `openai`, `@aws-sdk/client-bedrock-runtime`) หลังจากนี้ **ห้ามใครสั่ง `npm install` เพิ่มแพ็กเกจใหม่โดยพลการเด็ดขาด!**
2. **`src/types/contract.ts`** — ตกลงชื่อฟิลด์ JSON ขาเข้า (`AnalyzeRequest`) และขาออก (`CaseRecord`, `PipelineStageTrace`) ให้นิ่งในไฟล์เดียว เปรียบเหมือนหัวปลั๊กมาตรฐาน พอหัวปลั๊กตรงกัน หน้าบ้านและหลังบ้านแยกกันทำแล้วเอามาเสียบกันตอนเที่ยงจะติดทันที 100%
3. **`.env.example`** — ชื่อตัวแปร API Key มาตรฐานเดียวกันทั้งทีม (ส่วน `.env.local` ของจริงต้องอยู่ใน `.gitignore` ไม่ส่งขึ้น Git)

---

## ชั้นที่ 2: ตารางแบ่งเขตโฟลเดอร์ขาดจากกัน + "คาถาล้อมรั้ว Kiro" (ต้องแปะท้ายคำสั่งเสมอ!)

| คนรับผิดชอบ | Branch ของตัวเอง | โฟลเดอร์ที่อนุญาตให้ Kiro แตะได้เท่านั้น | โฟลเดอร์ต้องห้าม (ห้ามแตะเด็ดขาด!) |
| :--- | :--- | :--- | :--- |
| **Dev 1 (AI 4 ด่าน)** | `feat/ai` | `src/lib/ai/**`<br>`src/app/api/analyze/**`<br>`.kiro/specs/ai-orchestrator/**` | ห้ามแตะ `src/app/page.tsx`, `src/components/**`, `src/data/**`, `package.json` |
| **Dev 2 (Data & README)** | `feat/data` | `src/data/**`<br>`src/lib/db/**`<br>`src/app/api/cases/**`<br>`README.md` | ห้ามแตะ `src/lib/ai/**`, `src/app/page.tsx`, `src/components/**`, `package.json` |
| **Dev 3 (Frontend UI)** | `feat/ui` | `src/components/**`<br>`src/app/page.tsx`<br>`src/app/globals.css` | ห้ามแตะ `src/lib/ai/**`, `src/app/api/**`, `package.json` |

### ข้อความล้อมรั้ว Kiro (ก๊อปปี้ไปแปะท้ายคำสั่งใน Kiro ของแต่ละคน!)

- **ท้ายคำสั่งของ Dev 1:**
```text
[STRICT FILE BOUNDARY — ห้ามฝ่าฝืนเด็ดขาด]:
อนุญาตให้สร้างและแก้ไขไฟล์เฉพาะใน src/lib/ai/ และ src/app/api/analyze/ เท่านั้น!
ห้ามแก้ไข src/app/page.tsx, src/components/, package.json หรือ src/types/contract.ts เด็ดขาด (เพียง import Type จาก src/types/contract.ts มาใช้งานเท่านั้น) หากต้องการทดสอบ ให้ทดสอบผ่านคำสั่ง curl ยิงเข้า POST http://localhost:3000/api/analyze ใน Terminal เท่านั้น
```

- **ท้ายคำสั่งของ Dev 2:**
```text
[STRICT FILE BOUNDARY — ห้ามฝ่าฝืนเด็ดขาด]:
อนุญาตให้สร้างและแก้ไขไฟล์เฉพาะใน src/data/, src/lib/db/, src/app/api/cases/ และ README.md เท่านั้น!
ห้ามแก้ไข src/app/page.tsx, src/components/, src/lib/ai/, package.json หรือ src/types/contract.ts เด็ดขาด
```

- **ท้ายคำสั่งของ Dev 3:**
```text
[STRICT FILE BOUNDARY — ห้ามฝ่าฝืนเด็ดขาด]:
อนุญาตให้สร้างและแก้ไขไฟล์เฉพาะใน src/components/, src/app/page.tsx และ src/app/globals.css เท่านั้น!
ห้ามสร้างหรือแก้ไขไฟล์ใน src/lib/ai/, src/app/api/, package.json หรือ src/types/contract.ts เด็ดขาด ให้เรียกใช้งานหลังบ้านผ่าน fetch('/api/analyze') และ fetch('/api/cases') ตามโครงสร้าง Type ใน src/types/contract.ts เท่านั้น
```

---

## ชั้นที่ 3: กฎการใช้ Git แบบมืออาชีพในห้องแข่ง ("ห้ามพิมพ์ `git add .` มั่วๆ เด็ดขาด!")

ทุกครั้งที่ทำเสร็จ 1 ชิ้นและจะส่งขึ้น GitHub ให้ทำตาม 3 คำสั่งนี้ (ใช้เวลาแค่ 10 วินาที แต่กันพังได้ 100%):

1. **เช็ครายชื่อไฟล์ที่เปลี่ยนก่อนเสมอ:**
   ```bash
   git status
   ```
   *ดูด้วยตาเลยว่ามีไฟล์ของเพื่อนหลุดติดมาไหม!* ถ้าเผลอมีไฟล์นอกเขตโผล่มา (เช่น Dev 1 เผลอไปโดน `src/app/page.tsx`) ให้สั่งล้างเฉพาะไฟล์นั้นกลับคืนทันทีด้วยคำสั่ง:
   ```bash
   git checkout -- src/app/page.tsx
   ```

2. **สั่ง `git add` ระบุเฉพาะโฟลเดอร์ของตัวเองเท่านั้น (ห้ามใช้ `git add .`):**
   - **Dev 1 พิมพ์:**
     ```bash
     git add src/lib/ai src/app/api/analyze .kiro/specs/ai-orchestrator
     git commit -m "feat(ai): implement 4-stage AI orchestration pipeline"
     git push -u origin feat/ai
     ```
   - **Dev 2 พิมพ์:**
     ```bash
     git add src/data src/lib/db src/app/api/cases README.md
     git commit -m "feat(data): add BMA static reference lookup and case storage"
     git push -u origin feat/data
     ```
   - **Dev 3 พิมพ์:**
     ```bash
     git add src/components src/app/page.tsx src/app/globals.css
     git commit -m "feat(ui): build 2-tab BMA command view and 4-stage live stepper"
     git push -u origin feat/ui
     ```

3. **ตอนรวมร่างเข้า `main` (เวลา 11:50 น. และ 12:15 น.):**
   - เนื่องจากทั้ง 3 คนแก้ไฟล์คนละโฟลเดอร์กัน 100% พอกดเปิด Pull Request บนเว็บ GitHub จะขึ้นป้ายสีเขียว **`Able to merge`** ทันที กด Merge เรียงกัน 1-2-3 เสร็จใน 30 วินาที แล้วเครื่องพรีเซนต์ของ Dev 3 แค่พิมพ์ `git checkout main && git pull` พร้อมขึ้นเวทีทันที!
