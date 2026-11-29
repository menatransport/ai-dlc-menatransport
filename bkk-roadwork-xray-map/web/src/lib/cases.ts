import type { Dict } from "./i18n";

export type Risk = "high" | "mid" | "low";
export type Agency = "bma" | "water" | "power" | "telecom";
export type IssueType = "overlap" | "price" | "warranty";
export type FilterType = "all" | IssueType;

export const RISKS: Risk[] = ["high", "mid", "low"];
export const AGENCIES: Agency[] = ["bma", "water", "power", "telecom"];

export const AGC: Record<Agency, string> = {
  bma: "#334155",
  water: "#2F6FED",
  power: "#D97706",
  telecom: "#8B5CF6",
};

export const RISK_C: Record<Risk, { c: string; bg: string; fg: string }> = {
  high: { c: "#E0431A", bg: "#FDEDE7", fg: "#9A2A0A" },
  mid: { c: "#F08C00", bg: "#FFF3E0", fg: "#8A4B00" },
  low: { c: "#2F6FED", bg: "#E8F0FE", fg: "#1D4AB0" },
};

export interface Work {
  ag: Agency;
  name: string;
  what: string;
  /** month index from Oct 2025 (0) to Sep 2027 (23); e is exclusive */
  s: number;
  e: number;
}

export interface Case {
  id: string;
  road: string;
  seg: string;
  district: string;
  /** English road / segment / district labels */
  en: { road: string; seg: string; district: string };
  risk: Risk;
  types: IssueType[];
  works: Work[];
  item: string;
  unit: string;
  price: number;
  avg: number;
  conf: number;
  doc: string;
  ai: string;
  aiEn: string;
  /** approximate segment, used until data/cases.geojson is available */
  line: [number, number][];
  center: [number, number];
}

export const CASES: Case[] = [
  {
    id: "A", en: { road: "Sukhumvit Rd", seg: "Soi 71 – Soi 101", district: "Watthana · Phra Khanong" }, road: "ถ.สุขุมวิท", seg: "ซ.71 – ซ.101", district: "วัฒนา · พระโขนง", risk: "high", types: ["overlap", "price"],
    works: [
      { ag: "bma", name: "สำนักการโยธา", what: "ปรับปรุงทางเท้า", s: 0, e: 6 },
      { ag: "power", name: "กฟน.", what: "ขุดร้อยสายไฟลงดิน", s: 9, e: 20 },
    ],
    item: "ทางเท้า คสล. ปูกระเบื้อง", unit: "บาท / ตร.ม.", price: 2950, avg: 1850, conf: 92,
    doc: "TOR ปรับปรุงทางเท้า ถ.สุขุมวิท ช่วง ซ.71–101 · หน้า 14",
    ai: "ทางเท้าเสร็จ มี.ค. 69 แต่ กฟน. จะขุดร้อยสายต่อ ก.ค. 69 — เสนอเลื่อนงานทางเท้าไปทำหลังงานร้อยสาย และตรวจราคาที่สูงกว่าค่าเฉลี่ย 59%",
    aiEn: "Sidewalk finishes Mar 26 but MEA digs from Jul 26. Move the sidewalk job after the cabling and review a unit price 59% above average.",
    line: [[100.5926, 13.7149], [100.6011, 13.7057], [100.6053, 13.6967], [100.6091, 13.6891]],
    center: [100.6011, 13.7057],
  },
  {
    id: "B", en: { road: "Lat Phrao Rd", seg: "Soi 64 – Soi 101", district: "Wang Thonglang" }, road: "ถ.ลาดพร้าว", seg: "ซ.64 – ซ.101", district: "วังทองหลาง", risk: "mid", types: ["overlap"],
    works: [
      { ag: "bma", name: "เขตวังทองหลาง", what: "ปูผิวแอสฟัลต์ใหม่", s: 2, e: 5 },
      { ag: "water", name: "กปน.", what: "วางท่อประปา 600 มม.", s: 7, e: 14 },
    ],
    item: "ผิวจราจรแอสฟัลต์ติก", unit: "บาท / ตร.ม.", price: 410, avg: 380, conf: 88,
    doc: "แผนงานวางท่อ กปน. ปี 2569 · ตารางที่ 3",
    ai: "กปน. จะขุดหลังปูผิวเสร็จ 2 เดือน — เสนอให้เขตเลื่อนงานปูผิวไปหลังวางท่อ หรือรวมเป็นสัญญาเดียว",
    aiEn: "MWA digs 2 months after resurfacing. Move the resurfacing after the pipe work or merge both into one contract.",
    line: [[100.5985, 13.7968], [100.6105, 13.7884], [100.6248, 13.7786]],
    center: [100.6105, 13.7884],
  },
  {
    id: "C", en: { road: "Phahon Yothin Rd", seg: "Ha Yaek Lat Phrao – Saphan Khwai", district: "Chatuchak" }, road: "ถ.พหลโยธิน", seg: "ห้าแยกลาดพร้าว – สะพานควาย", district: "จตุจักร", risk: "mid", types: ["overlap"],
    works: [
      { ag: "bma", name: "สำนักการโยธา", what: "ปรับปรุงทางเท้า", s: 4, e: 9 },
      { ag: "telecom", name: "NT", what: "วางท่อร้อยสายสื่อสาร", s: 8, e: 13 },
    ],
    item: "ทางเท้า คสล.", unit: "บาท / ตร.ม.", price: 1920, avg: 1850, conf: 81,
    doc: "คำขออนุญาตขุด NT เลขที่ [เลขคำขอ]",
    ai: "สองงานทำซ้อนกัน 1 เดือนบนช่วงเดียวกัน — รวมเป็นการปิดพื้นที่ครั้งเดียว ลดวันปิดช่องจราจร",
    aiEn: "Both jobs overlap for a month on the same segment. Combine them into one closure to cut lane-closure days.",
    line: [[100.5616, 13.8158], [100.5538, 13.8026], [100.5498, 13.7938]],
    center: [100.5538, 13.8026],
  },
  {
    id: "D", en: { road: "Rama IV Rd", seg: "Sam Yan – Khlong Toei", district: "Pathum Wan · Khlong Toei" }, road: "ถ.พระราม 4", seg: "สามย่าน – คลองเตย", district: "ปทุมวัน · คลองเตย", risk: "high", types: ["overlap", "price"],
    works: [
      { ag: "bma", name: "สำนักการระบายน้ำ", what: "วางท่อระบายน้ำ", s: 0, e: 8 },
      { ag: "power", name: "กฟน.", what: "สายไฟฟ้าใต้ดิน", s: 3, e: 15 },
    ],
    item: "ท่อระบายน้ำ คสล. Ø 1.20 ม.", unit: "บาท / ม.", price: 18500, avg: 12400, conf: 90,
    doc: "คำของบประมาณ สนน. ปี 2569 · หน้า 211",
    ai: "สองหน่วยงานขุดแนวเดียวกันพร้อมกัน 5 เดือน — เสนอทำแผนขุดร่วม และขอราคากลางท่อ Ø 1.20 ม. ที่สูงกว่าค่าเฉลี่ย 49%",
    aiEn: "Two agencies dig the same line for 5 months. Plan one joint excavation and request the reference price for 1.20 m pipe, 49% above average.",
    line: [[100.5296, 13.7327], [100.5363, 13.7292], [100.5455, 13.7257], [100.5537, 13.7223]],
    center: [100.5409, 13.7275],
  },
  {
    id: "E", en: { road: "Ramkhamhaeng Rd", seg: "Soi 24 – Soi 65", district: "Bang Kapi" }, road: "ถ.รามคำแหง", seg: "ซ.24 – ซ.65", district: "บางกะปิ", risk: "low", types: ["price"],
    works: [{ ag: "bma", name: "เขตบางกะปิ", what: "ปูผิวแอสฟัลต์ใหม่", s: 5, e: 8 }],
    item: "ผิวจราจรแอสฟัลต์ติก", unit: "บาท / ตร.ม.", price: 520, avg: 380, conf: 86,
    doc: "TOR ปรับปรุงผิวจราจร เขตบางกะปิ · หน้า 6",
    ai: "ไม่พบงานขุดทับซ้อน แต่ราคาต่อหน่วยสูงกว่าค่าเฉลี่ย 37% — เสนอให้ทบทวนราคากลางก่อนประกาศ",
    aiEn: "No overlapping digs, but the unit price is 37% above average. Review the reference price before tendering.",
    line: [[100.6068, 13.7489], [100.6185, 13.7553], [100.6302, 13.7602]],
    center: [100.6185, 13.7553],
  },
  {
    id: "F", en: { road: "Phetkasem Rd", seg: "Soi 48 – Soi 69", district: "Phasi Charoen · Bang Khae" }, road: "ถ.เพชรเกษม", seg: "ซ.48 – ซ.69", district: "ภาษีเจริญ · บางแค", risk: "mid", types: ["overlap", "warranty"],
    works: [
      { ag: "bma", name: "สำนักการโยธา", what: "ผิวทาง (ประกันถึง ก.ย. 70)", s: 0, e: 3 },
      { ag: "water", name: "กปน.", what: "เปลี่ยนท่อประปา", s: 10, e: 16 },
    ],
    item: "ผิวจราจรแอสฟัลต์ติก", unit: "บาท / ตร.ม.", price: 395, avg: 380, conf: 84,
    doc: "ทะเบียนถนนในระยะประกัน สนย. · แถวที่ [ลำดับ]",
    ai: "ถนนยังอยู่ในประกันผู้รับจ้าง — แจ้งผู้รับจ้างก่อน กปน. เข้าขุด และกำหนดให้คืนสภาพตามมาตรฐานเดิม",
    aiEn: "The road is still under contractor warranty. Notify the contractor before MWA digs and require reinstatement to the original spec.",
    line: [[100.4418, 13.7178], [100.4290, 13.7149], [100.4152, 13.7126]],
    center: [100.4290, 13.7149],
  },
];

/** The case with road, seg and district in the chosen language. */
export const loc = (c: Case, th: boolean): Case => (th ? c : { ...c, ...c.en });

export const caseNo = (c: Case) => CASES.findIndex((x) => x.id === c.id) + 1;

export const pct = (c: Case) => Math.round(((c.price - c.avg) / c.avg) * 100);

export function fmtM(t: Dict, i: number) {
  const y = t.y0 + Math.floor((i + 9) / 12);
  return `${t.months[i % 12]} ${y}`;
}

export interface FilterState {
  filter: FilterType;
  risks: Record<Risk, boolean>;
  layers: Record<Agency, boolean>;
}

export const matchFilter = (c: Case, f: FilterType) => f === "all" || c.types.includes(f as IssueType);
export const matchLayer = (c: Case, s: FilterState) =>
  c.works.some((w) => s.layers[w.ag]) && s.risks[c.risk];

export const visibleCases = (s: FilterState) => CASES.filter((c) => matchFilter(c, s.filter) && matchLayer(c, s));

export function activeFilterCount(s: FilterState) {
  return (
    (s.filter === "all" ? 0 : 1) +
    AGENCIES.filter((k) => !s.layers[k]).length +
    RISKS.filter((k) => !s.risks[k]).length
  );
}

export interface Gap {
  l: number;
  r: number;
  txt: string;
}

export function gapInfo(t: Dict, c: Case): Gap | null {
  if (c.works.length < 2) return null;
  const [a, b] = c.works;
  if (b.s >= a.e) return { l: a.e, r: b.s, txt: t.redig.replace("{n}", String(b.s - a.e)) };
  const r = Math.min(a.e, b.e);
  return { l: b.s, r, txt: t.concurrent.replace("{n}", String(r - b.s)) };
}

export function summary(t: Dict, c: Case) {
  const g = gapInfo(t, c);
  const p = pct(c);
  const parts: string[] = [];
  if (g) parts.push(g.txt);
  if (p >= 20) parts.push(`${t.pricePlus}${p}%`);
  if (c.types.includes("warranty")) parts.push(t.warrantyShort);
  return parts.join(" · ");
}

export const searchText = (c: Case) =>
  [c.id, c.road, c.seg, c.district, c.en.road, c.en.seg, c.en.district, c.doc, c.item, ...c.works.map((w) => `${w.name} ${w.what}`)].join(" ").toLowerCase();
