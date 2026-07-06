// Kim Pack Costing — Phase 1 prototype config.
// Nav + list/form page definitions with mock data mirroring the real kimpai-web
// (bucketed here so thin route files stay config-driven).

export type Column = { key: string; label: string; align?: "right" };
export type Row = Record<string, string | number>;
export type FilterDef = { key: string; allLabel: string };
export type ListConfig = {
  title: string;
  tabs?: string[];
  filters: FilterDef[];
  cta?: string;
  createHref?: string;
  columns: Column[];
  rows: Row[];
  empty?: string;
};
export type FormField = { label: string; type: "text" | "select"; required?: boolean; placeholder?: string; options?: string[] };
export type FormGroup = { title?: string; fields: FormField[] };
export type FormConfig = { title: string; backHref: string; groups: FormGroup[] };

export const NAV = {
  main: [
    { label: "ภาพรวมสถานะ", href: "/kimpack/status" },
    { label: "ข้อมูลการพิมพ์", href: "/kimpack/printing" },
    { label: "โครงสร้าง Web", href: "/kimpack/web" },
    { label: "โครงสร้างหลอด", href: "/kimpack/tube" },
    { label: "โครงสร้างฝา", href: "/kimpack/cap" },
    { label: "โครงสร้างราคารวม", href: "/kimpack/price" },
  ],
  phase2: [
    { label: "ต้นทุน Export", href: "/kimpack/export" },
    { label: "สรุป & ปรับราคา", href: "/kimpack/summary" },
    { label: "เทียบราคา", href: "/kimpack/compare" },
  ],
  settingsVars: [
    { label: "ตัวแปรข้อมูลการพิมพ์", href: "/kimpack/settings/printing-parameters" },
    { label: "ตัวแปร Web", href: "/kimpack/settings/web-parameters" },
    { label: "ตัวแปรหลอด", href: "/kimpack/settings/tube-parameters" },
    { label: "ตัวแปรฝา", href: "/kimpack/settings/cap-parameters" },
    { label: "ตัวแปรโครงสร้างราคารวม", href: "/kimpack/settings/total-price-parameters" },
  ],
  settingsOther: [
    { label: "ตั้งค่า Laminate web", href: "/kimpack/settings/laminate" },
    { label: "ตั้งค่า Diameter", href: "/kimpack/settings/diameter" },
    { label: "ตั้งรายชื่อลูกค้า", href: "/kimpack/settings/customers" },
    { label: "ตั้งค่า MOQ", href: "/kimpack/settings/moq" },
    { label: "ตั้งค่าผู้ใช้", href: "/kimpack/settings/users" },
  ],
};

const structureCols = (first: Column): Column[] => [
  first,
  { key: "customer", label: "ชื่อลูกค้า" },
  { key: "type", label: "ประเภทลูกค้า" },
  { key: "year", label: "ปี" },
  { key: "quarter", label: "Quarter" },
  { key: "volume", label: "Annual volume" },
  { key: "modified", label: "วันที่แก้ไข" },
];

const LIST: Record<string, ListConfig> = {
  printing: {
    title: "ข้อมูลการพิมพ์",
    tabs: ["การตั้งราคา", "การตั้ง Add-on", "การคิด Waste"],
    filters: [
      { key: "customer", allLabel: "ลูกค้าทั้งหมด" },
      { key: "year", allLabel: "ปีทั้งหมด" },
      { key: "quarter", allLabel: "Quarter ทั้งหมด" },
    ],
    cta: "ตั้งข้อมูลการพิมพ์",
    createHref: "/kimpack/printing/new",
    columns: [
      { key: "name", label: "ชื่อข้อมูลการพิมพ์" },
      { key: "customer", label: "ชื่อลูกค้า" },
      { key: "type", label: "ประเภทลูกค้า" },
      { key: "year", label: "ปี" },
      { key: "quarter", label: "Quarter" },
      { key: "status", label: "สถานะ" },
      { key: "volume", label: "Annual volume" },
      { key: "modified", label: "วันที่แก้ไข" },
    ],
    rows: [
      { name: "test", customer: "-", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q4", status: "active", volume: "10,000", modified: "21/05/2026 - 14:04:03" },
      { name: "-", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q3", status: "active", volume: "-", modified: "06/05/2026 - 13:42:13" },
      { name: "-", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q2", status: "active", volume: "-", modified: "06/05/2026 - 13:42:13" },
      { name: "-", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q1", status: "active", volume: "-", modified: "06/05/2026 - 13:42:13" },
    ],
  },
  web: {
    title: "โครงสร้าง Web",
    filters: [
      { key: "customer", allLabel: "ลูกค้าทั้งหมด" },
      { key: "year", allLabel: "ทุกปี" },
      { key: "quarter", allLabel: "ทุก Quarter" },
    ],
    cta: "ตั้งโครงสร้าง Web",
    createHref: "/kimpack/web/new",
    columns: structureCols({ key: "name", label: "ชื่อโครงสร้าง Web" }),
    rows: [
      { name: "-", customer: "-", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q1", volume: "-", modified: "25/06/2026 - 10:23:59" },
      { name: "โครงสร้าง Web 1 Q1", customer: "P&G (ยาสีฟัน)", type: "ลูกค้าพิเศษ", year: 2026, quarter: "Q1", volume: "-", modified: "24/06/2026 - 17:20:21" },
      { name: "-", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q4", volume: "-", modified: "06/05/2026 - 13:42:15" },
      { name: "-", customer: "P&G (ยาสีฟัน)", type: "ลูกค้าพิเศษ", year: 2026, quarter: "Q3", volume: "-", modified: "24/06/2026 - 13:48:45" },
      { name: "-", customer: "P&G (ยาสีฟัน)", type: "ลูกค้าพิเศษ", year: 2026, quarter: "Q2", volume: "-", modified: "24/06/2026 - 17:46:31" },
      { name: "-", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q1", volume: "-", modified: "06/05/2026 - 13:42:15" },
    ],
  },
  tube: {
    title: "โครงสร้างหลอด",
    tabs: ["การตั้งโครงสร้าง", "การตั้ง Add-on"],
    filters: [
      { key: "customer", allLabel: "ลูกค้าทั้งหมด" },
      { key: "year", allLabel: "ปีทั้งหมด" },
      { key: "quarter", allLabel: "Quarter ทั้งหมด" },
    ],
    cta: "ตั้งโครงสร้างหลอด",
    createHref: "/kimpack/tube/new",
    columns: [
      { key: "customer", label: "ชื่อลูกค้า" },
      { key: "type", label: "ประเภทลูกค้า" },
      { key: "year", label: "ปี" },
      { key: "quarter", label: "Quarter" },
      { key: "modified", label: "วันที่แก้ไข" },
    ],
    rows: [],
    empty: "ไม่พบข้อมูลโครงสร้างหลอด",
  },
  cap: {
    title: "โครงสร้างฝา",
    tabs: ["การตั้งโครงสร้าง", "การตั้ง Add-on"],
    filters: [
      { key: "customer", allLabel: "ลูกค้าทั้งหมด" },
      { key: "year", allLabel: "ปีทั้งหมด" },
      { key: "quarter", allLabel: "Quarter ทั้งหมด" },
    ],
    cta: "ตั้งโครงสร้างฝา",
    createHref: "/kimpack/cap/new",
    columns: [
      { key: "code", label: "รหัสฝา" },
      { key: "customer", label: "ชื่อลูกค้า" },
      { key: "type", label: "ประเภทลูกค้า" },
      { key: "year", label: "ปี" },
      { key: "quarter", label: "Quarter" },
      { key: "modified", label: "วันที่แก้ไข" },
    ],
    rows: [],
    empty: "ไม่พบข้อมูลโครงสร้างฝา",
  },
  price: {
    title: "โครงสร้างราคารวม",
    filters: [
      { key: "customer", allLabel: "ทั้งหมด" },
      { key: "year", allLabel: "ปีทั้งหมด" },
      { key: "quarter", allLabel: "Quarter ทั้งหมด" },
    ],
    cta: "ตั้งโครงสร้างราคารวม",
    createHref: "/kimpack/price/new",
    columns: structureCols({ key: "name", label: "ชื่อโครงสร้าง" }),
    rows: [
      { name: "โครงสร้าง 2", customer: "P&G (ยาสีฟัน)", type: "ลูกค้าพิเศษ", year: 2026, quarter: "Q2", volume: "100", modified: "25/06/2026 - 10:57:13" },
      { name: "UAT P&G ยาสระผม 2026 Q3 - Version 1.0", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q3", volume: "-", modified: "21/05/2026 - 13:30:18" },
      { name: "UAT P&G ยาสระผม 2026 Q3", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q3", volume: "-", modified: "12/01/2026 - 16:34:33" },
      { name: "ยาสระผม 2026", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q2", volume: "-", modified: "09/01/2026 - 15:49:49" },
      { name: "T1", customer: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", year: 2026, quarter: "Q1", volume: "-", modified: "08/01/2026 - 15:49:25" },
    ],
  },
};

const SETTINGS: Record<string, ListConfig> = {
  "printing-parameters": {
    title: "ตัวแปรข้อมูลการพิมพ์",
    tabs: ["การตั้งราคา", "การตั้ง Add-on", "การคิด Waste"],
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่มตัวแปร",
    columns: [
      { key: "name", label: "ชื่อตัวแปร" },
      { key: "kind", label: "ชนิดของตัวแปร" },
      { key: "units", label: "จำนวนหน่วยของตัวแปร" },
      { key: "status", label: "สถานะ" },
    ],
    rows: [
      { name: "จำนวนสี", kind: "ป้อนข้อความ", units: 0, status: "เปิดใช้งาน" },
      { name: "ประเภทการพิมพ์", kind: "ตัวเลือก", units: 6, status: "เปิดใช้งาน" },
      { name: "เคลือบเงา", kind: "ตัวเลือก", units: 8, status: "เปิดใช้งาน" },
      { name: "Slikscreen", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน" },
      { name: "Cold stamp", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน" },
      { name: "Hot stamp", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน" },
      { name: "Hologram", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน" },
      { name: "Add-ons", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน" },
      { name: "Test1", kind: "ป้อนข้อความ", units: 1, status: "เปิดใช้งาน" },
      { name: "MOQ Test-UAT", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน" },
    ],
  },
  customers: {
    title: "ตั้งรายชื่อลูกค้า",
    filters: [{ key: "type", allLabel: "ประเภทลูกค้าทั้งหมด" }],
    cta: "เพิ่มรายชื่อลูกค้า",
    columns: [
      { key: "name", label: "ชื่อลูกค้า" },
      { key: "type", label: "ประเภทลูกค้า" },
      { key: "status", label: "สถานะ" },
    ],
    rows: [
      { name: "P&G (ยาสีฟัน)", type: "ลูกค้าพิเศษ", status: "เปิดใช้งาน" },
      { name: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป", status: "เปิดใช้งาน" },
      { name: "ลูกค้าตัวอย่าง 2", type: "ลูกค้าพิเศษ", status: "ปิดใช้งาน" },
      { name: "ลูกค้าตัวอย่าง 1", type: "ลูกค้าทั่วไป", status: "เปิดใช้งาน" },
    ],
  },
  users: {
    title: "ตั้งค่าผู้ใช้",
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่มผู้ใช้งาน",
    columns: [
      { key: "name", label: "ชื่อนามสกุล" },
      { key: "username", label: "ชื่อผู้ใช้งาน" },
      { key: "position", label: "ตำแหน่ง" },
      { key: "empId", label: "รหัสพนักงาน" },
      { key: "status", label: "สถานะ" },
    ],
    rows: [{ name: "Admin User", username: "admin", position: "admin", empId: "EMP-0001", status: "เปิดใช้งาน" }],
  },
};

// settings pages not yet fleshed out — keep nav honest with a titled empty state
const SETTINGS_TITLES: Record<string, string> = {
  "web-parameters": "ตัวแปร Web",
  "tube-parameters": "ตัวแปรหลอด",
  "cap-parameters": "ตัวแปรฝา",
  "total-price-parameters": "ตัวแปรโครงสร้างราคารวม",
  laminate: "ตั้งค่า Laminate web",
  diameter: "ตั้งค่า Diameter",
  moq: "ตั้งค่า MOQ",
};

const FORM: Record<string, FormConfig> = {
  printing: {
    title: "เพิ่มข้อมูลการพิมพ์",
    backHref: "/kimpack/printing",
    groups: [
      {
        fields: [
          { label: "ชื่อข้อมูลการพิมพ์", type: "text" },
          { label: "ประเภทลูกค้า", type: "select", required: true },
          { label: "ชื่อลูกค้า", type: "select" },
          { label: "ปี", type: "select", required: true },
          { label: "Quarter", type: "select", required: true },
          { label: "Annual volume", type: "text" },
        ],
      },
      {
        title: "รายละเอียดการพิมพ์",
        fields: [
          { label: "จำนวนสี", type: "text", required: true },
          { label: "ประเภทการพิมพ์", type: "select", required: true },
          { label: "เคลือบเงา", type: "select", required: true },
          { label: "Slikscreen", type: "select", required: true },
          { label: "Cold stamp", type: "select", required: true },
          { label: "Hot stamp", type: "select", required: true },
          { label: "Hologram", type: "select", required: true },
          { label: "Add-ons", type: "select", required: true },
          { label: "Test1", type: "text", required: true },
          { label: "MOQ Test-UAT", type: "select", required: true },
        ],
      },
      {
        fields: [
          { label: "MOQ", type: "text", required: true },
          { label: "ค่าพิมพ์ (฿/ตรม)", type: "text", required: true },
        ],
      },
    ],
  },
  price: {
    title: "ตั้งโครงสร้างราคารวม",
    backHref: "/kimpack/price",
    groups: [
      {
        fields: [
          { label: "ชื่อโครงสร้าง", type: "text" },
          { label: "ชื่อลูกค้า", type: "select" },
          { label: "ปี", type: "select" },
          { label: "Quarter", type: "select" },
          { label: "Annual volume", type: "text" },
        ],
      },
    ],
  },
};

// ── Per-dealer setup status ──────────────────────────────────────────────
// Which of the 5 structures each customer has completed, per quarter.
// Boolean order = STRUCTURES order: printing, web, tube, cap, price.
export const STRUCTURES = [
  { key: "printing", label: "ข้อมูลการพิมพ์", parts: ["การตั้งราคา", "การตั้ง Add-on", "การคิด Waste"] },
  { key: "web", label: "โครงสร้าง Web", parts: ["โครงสร้าง Web", "Laminate Web"] },
  { key: "tube", label: "โครงสร้างหลอด", parts: ["การตั้งโครงสร้าง", "การตั้ง Add-on"] },
  { key: "cap", label: "โครงสร้างฝา", parts: ["การตั้งโครงสร้าง", "การตั้ง Add-on"] },
  { key: "price", label: "โครงสร้างราคารวม", parts: ["โครงสร้างราคารวม"] },
];

export const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];

// Number of completed sub-parts per structure, per quarter (see STRUCTURES.parts).
export type DealerStatus = {
  customer: string;
  type: string;
  quarters: Record<string, Record<string, number>>;
};

export const dealerStatus: DealerStatus[] = [
  {
    customer: "P&G (ยาสีฟัน)",
    type: "ลูกค้าพิเศษ",
    quarters: {
      Q1: { printing: 0, web: 2, tube: 0, cap: 0, price: 0 },
      Q2: { printing: 1, web: 2, tube: 0, cap: 0, price: 1 },
      Q3: { printing: 0, web: 2, tube: 0, cap: 0, price: 0 },
      Q4: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
    },
  },
  {
    customer: "P&G (ยาสระผม)",
    type: "ลูกค้าทั่วไป",
    quarters: {
      Q1: { printing: 3, web: 2, tube: 0, cap: 0, price: 1 },
      Q2: { printing: 2, web: 0, tube: 0, cap: 0, price: 1 },
      Q3: { printing: 3, web: 0, tube: 1, cap: 0, price: 1 },
      Q4: { printing: 2, web: 2, tube: 0, cap: 0, price: 0 },
    },
  },
  {
    customer: "ลูกค้าตัวอย่าง 1",
    type: "ลูกค้าทั่วไป",
    quarters: {
      Q1: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
      Q2: { printing: 1, web: 0, tube: 0, cap: 0, price: 0 },
      Q3: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
      Q4: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
    },
  },
  {
    customer: "ลูกค้าตัวอย่าง 2",
    type: "ลูกค้าพิเศษ",
    quarters: {
      Q1: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
      Q2: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
      Q3: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
      Q4: { printing: 0, web: 0, tube: 0, cap: 0, price: 0 },
    },
  },
];

export function getListConfig(section: string): ListConfig {
  return LIST[section] ?? { title: section, filters: [], columns: [{ key: "name", label: "ชื่อ" }], rows: [], empty: "ไม่พบข้อมูล" };
}

export function getSettingsConfig(section: string): ListConfig {
  if (SETTINGS[section]) return SETTINGS[section];
  return {
    title: SETTINGS_TITLES[section] ?? section,
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่มข้อมูล",
    columns: [
      { key: "name", label: "ชื่อ" },
      { key: "status", label: "สถานะ" },
    ],
    rows: [],
    empty: "อยู่ระหว่างจัดทำใน prototype (อ้างอิงจากระบบจริง)",
  };
}

export function getFormConfig(section: string): FormConfig {
  return (
    FORM[section] ?? {
      title: "เพิ่มข้อมูล",
      backHref: `/kimpack/${section}`,
      groups: [
        {
          fields: [
            { label: "ชื่อ", type: "text" },
            { label: "ชื่อลูกค้า", type: "select" },
            { label: "ปี", type: "select" },
            { label: "Quarter", type: "select" },
          ],
        },
      ],
    }
  );
}

// ── Phase 2 · Module C — price structure breakdown (L1/L2/L3) ────────────────
export type CostLeaf = { label: string; base: number };
export type CostGroup = { key: string; label: string; icisDriven?: boolean; children: CostLeaf[] };
export type PriceStructure = {
  id: string;
  label: string;
  customer: string;
  year: string;
  quarter: string;
  groups: CostGroup[];
};

export const priceStructures: PriceStructure[] = [
  {
    id: "shampoo-q2",
    label: "P&G (ยาสระผม) · 2026 · Q2",
    customer: "P&G (ยาสระผม)",
    year: "2026",
    quarter: "Q2",
    groups: [
      { key: "web", label: "Web (Laminate)", icisDriven: true, children: [{ label: "Laminate", base: 2.8 }, { label: "Web Add-on", base: 1.3 }] },
      { key: "printing", label: "Printing", children: [{ label: "ค่าพิมพ์", base: 2.4 }, { label: "Printing Add-on", base: 0.8 }] },
      { key: "cap", label: "Cap", children: [{ label: "ราคาฝา", base: 1.94 }, { label: "Cap Waste (รวม margin)", base: 0.16 }] },
      { key: "tube", label: "Tube Forming", children: [{ label: "ขึ้นรูปหลอด", base: 1.5 }] },
      { key: "export", label: "Export", children: [{ label: "Freight", base: 1.1 }, { label: "Packing", base: 0.5 }] },
    ],
  },
  {
    id: "shampoo-q3",
    label: "P&G (ยาสระผม) · 2026 · Q3",
    customer: "P&G (ยาสระผม)",
    year: "2026",
    quarter: "Q3",
    groups: [
      { key: "web", label: "Web (Laminate)", icisDriven: true, children: [{ label: "Laminate", base: 3.05 }, { label: "Web Add-on", base: 1.3 }] },
      { key: "printing", label: "Printing", children: [{ label: "ค่าพิมพ์", base: 2.4 }, { label: "Printing Add-on", base: 0.9 }] },
      { key: "cap", label: "Cap", children: [{ label: "ราคาฝา", base: 2.02 }, { label: "Cap Waste (รวม margin)", base: 0.18 }] },
      { key: "tube", label: "Tube Forming", children: [{ label: "ขึ้นรูปหลอด", base: 1.55 }] },
      { key: "export", label: "Export", children: [{ label: "Freight", base: 1.25 }, { label: "Packing", base: 0.5 }] },
    ],
  },
  {
    id: "toothpaste-q2",
    label: "P&G (ยาสีฟัน) · 2026 · Q2",
    customer: "P&G (ยาสีฟัน)",
    year: "2026",
    quarter: "Q2",
    groups: [
      { key: "web", label: "Web (Laminate)", icisDriven: true, children: [{ label: "Laminate", base: 2.6 }, { label: "Web Add-on", base: 1.1 }] },
      { key: "printing", label: "Printing", children: [{ label: "ค่าพิมพ์", base: 2.1 }, { label: "Printing Add-on", base: 0.7 }] },
      { key: "cap", label: "Cap", children: [{ label: "ราคาฝา", base: 1.8 }, { label: "Cap Waste (รวม margin)", base: 0.15 }] },
      { key: "tube", label: "Tube Forming", children: [{ label: "ขึ้นรูปหลอด", base: 1.4 }] },
      { key: "export", label: "Export", children: [{ label: "Freight", base: 0.9 }, { label: "Packing", base: 0.4 }] },
    ],
  },
];

export const baht = (n: number) => `฿${n.toFixed(2)}`;
export const groupBase = (g: CostGroup) => g.children.reduce((s, c) => s + c.base, 0);

// BR-C5 — adjustment history per price structure (overlay snapshots, non-destructive)
export type AdjustmentEntry = {
  id: string;
  month: string;
  by: string;
  icis: number;
  adj: Record<string, number>;
  note?: string;
};

export const adjustmentHistorySeed: Record<string, AdjustmentEntry[]> = {
  "shampoo-q2": [
    { id: "h1", month: "เม.ย. 2026", by: "คุณมะปราง", icis: 2.0, adj: {}, note: "ICIS ต้นไตรมาส" },
    { id: "h2", month: "พ.ค. 2026", by: "คุณโจ", icis: 2.0, adj: { printing: -3 }, note: "ลด Printing ชั่วคราว" },
  ],
  "shampoo-q3": [
    { id: "h3", month: "ก.ค. 2026", by: "คุณมะปราง", icis: 4.2, adj: {}, note: "ICIS Q3" },
  ],
  "toothpaste-q2": [],
};

export const ADJ_MONTHS = [
  "ม.ค. 2026", "ก.พ. 2026", "มี.ค. 2026", "เม.ย. 2026", "พ.ค. 2026", "มิ.ย. 2026",
  "ก.ค. 2026", "ส.ค. 2026", "ก.ย. 2026", "ต.ค. 2026", "พ.ย. 2026", "ธ.ค. 2026",
];

// ── Store-vs-store comparison — price + all form fields, per store ("-" = ไม่ได้กรอก) ──
export const COMPARE_STORES = [
  { key: "toothpaste", store: "P&G (ยาสีฟัน)", type: "ลูกค้าพิเศษ" },
  { key: "shampoo", store: "P&G (ยาสระผม)", type: "ลูกค้าทั่วไป" },
  { key: "sample1", store: "ลูกค้าตัวอย่าง 1", type: "ลูกค้าทั่วไป" },
];

export type CmpField = { label: string; values: Record<string, string> };
export type CmpPart = { key: string; label: string; spec: string; price: Record<string, number>; fields: CmpField[] };

export const COMPARE_MODULES: { module: string; parts: CmpPart[] }[] = [
  { module: "Web", parts: [
      {
        key: "laminate", label: "Laminate", spec: "โครงสร้างลามิเนต",
        price: { toothpaste: 2.6, shampoo: 2.8, sample1: 2.8 },
        fields: [
          { label: "ชื่อสเปค", values: { toothpaste: "ABL-TP", shampoo: "PBL-SH", sample1: "PBL-SH" } },
          { label: "Laminate web", values: { toothpaste: "ABL", shampoo: "PBL", sample1: "PBL" } },
          { label: "จำนวนชั้น", values: { toothpaste: "5 ชั้น", shampoo: "5 ชั้น", sample1: "5 ชั้น" } },
          { label: "Total Thickness", values: { toothpaste: "300µm", shampoo: "320µm", sample1: "320µm" } },
          { label: "Layers %", values: { toothpaste: "-", shampoo: "20/60/20", sample1: "20/60/20" } },
        ],
      },
      {
        key: "webAddon", label: "Web Add-on", spec: "เคลือบผิว",
        price: { toothpaste: 1.3, shampoo: 1.3, sample1: 1.3 },
        fields: [
          { label: "เคลือบเงา", values: { toothpaste: "Gloss", shampoo: "Gloss", sample1: "Gloss" } },
          { label: "Spot UV", values: { toothpaste: "-", shampoo: "-", sample1: "-" } },
        ],
      },
  ] },
  { module: "Printing", parts: [
      {
        key: "print", label: "ค่าพิมพ์", spec: "งานพิมพ์",
        price: { toothpaste: 2.1, shampoo: 2.4, sample1: 2.4 },
        fields: [
          { label: "จำนวนสี", values: { toothpaste: "6", shampoo: "8", sample1: "8" } },
          { label: "ประเภทการพิมพ์", values: { toothpaste: "Offset", shampoo: "Offset", sample1: "Offset" } },
          { label: "เคลือบเงา", values: { toothpaste: "Gloss", shampoo: "Gloss", sample1: "Gloss" } },
          { label: "ค่าพิมพ์ (฿/ตรม)", values: { toothpaste: "1.80", shampoo: "2.00", sample1: "2.00" } },
          { label: "MOQ", values: { toothpaste: "100k", shampoo: "100k", sample1: "100k" } },
        ],
      },
      {
        key: "printAddon", label: "Printing Add-on", spec: "งานตกแต่ง",
        price: { toothpaste: 0.8, shampoo: 0.8, sample1: 0.8 },
        fields: [
          { label: "Slikscreen", values: { toothpaste: "-", shampoo: "มี", sample1: "มี" } },
          { label: "Cold stamp", values: { toothpaste: "มี", shampoo: "มี", sample1: "มี" } },
          { label: "Hot stamp", values: { toothpaste: "ไม่มี", shampoo: "ไม่มี", sample1: "ไม่มี" } },
          { label: "Hologram", values: { toothpaste: "-", shampoo: "ไม่มี", sample1: "ไม่มี" } },
          { label: "Add-ons", values: { toothpaste: "ไม่มี", shampoo: "ไม่มี", sample1: "ไม่มี" } },
          { label: "Test1", values: { toothpaste: "-", shampoo: "T-01", sample1: "T-01" } },
          { label: "MOQ Test-UAT", values: { toothpaste: "-", shampoo: "A", sample1: "A" } },
        ],
      },
  ] },
  { module: "Cap", parts: [
      {
        key: "cap", label: "ราคาฝา", spec: "ฝา",
        price: { toothpaste: 1.8, shampoo: 1.94, sample1: 1.94 },
        fields: [
          { label: "ประเภทฝา", values: { toothpaste: "screw", shampoo: "flip-top", sample1: "flip-top" } },
          { label: "ขนาด", values: { toothpaste: "ø30", shampoo: "ø24", sample1: "ø24" } },
          { label: "แหล่งที่มา", values: { toothpaste: "Kim หา (import)", shampoo: "ลูกค้าดีล", sample1: "ลูกค้าดีล" } },
          { label: "Supplier", values: { toothpaste: "Cap Co A", shampoo: "-", sample1: "-" } },
          { label: "MOQ tier", values: { toothpaste: "100k", shampoo: "100k", sample1: "100k" } },
          { label: "ภาษีนำเข้า", values: { toothpaste: "5%", shampoo: "-", sample1: "-" } },
        ],
      },
      {
        key: "capWaste", label: "Cap Waste (รวม margin)", spec: "waste",
        price: { toothpaste: 0.16, shampoo: 0.16, sample1: 0.16 },
        fields: [
          { label: "waste %", values: { toothpaste: "12%", shampoo: "12%", sample1: "12%" } },
          { label: "รวม margin", values: { toothpaste: "ใช่", shampoo: "ใช่", sample1: "ใช่" } },
        ],
      },
  ] },
  { module: "Tube", parts: [
      {
        key: "tube", label: "ขึ้นรูปหลอด", spec: "หลอด",
        price: { toothpaste: 1.4, shampoo: 1.5, sample1: 1.5 },
        fields: [
          { label: "เส้นผ่านศูนย์กลาง", values: { toothpaste: "ø30", shampoo: "ø35", sample1: "ø35" } },
          { label: "ความยาว", values: { toothpaste: "L150", shampoo: "L160", sample1: "L160" } },
          { label: "Diameter setting", values: { toothpaste: "D30", shampoo: "D35", sample1: "D35" } },
        ],
      },
  ] },
  { module: "Export", parts: [
      {
        key: "freight", label: "Freight", spec: "ค่าขนส่ง",
        price: { toothpaste: 0.9, shampoo: 1.1, sample1: 1.1 },
        fields: [
          { label: "Incoterms", values: { toothpaste: "FOB", shampoo: "CIF", sample1: "CIF" } },
          { label: "ช่องทาง", values: { toothpaste: "sea", shampoo: "sea", sample1: "sea" } },
          { label: "ท่าเรือ", values: { toothpaste: "Laem Chabang", shampoo: "Laem Chabang", sample1: "Laem Chabang" } },
          { label: "ปลายทาง", values: { toothpaste: "-", shampoo: "Rotterdam", sample1: "Rotterdam" } },
          { label: "tubes/carton", values: { toothpaste: "200", shampoo: "200", sample1: "200" } },
          { label: "cartons/pallet", values: { toothpaste: "40", shampoo: "40", sample1: "40" } },
        ],
      },
      {
        key: "packing", label: "Packing", spec: "บรรจุ",
        price: { toothpaste: 0.5, shampoo: 0.5, sample1: 0.5 },
        fields: [
          { label: "pallet", values: { toothpaste: "Wood", shampoo: "Wood", sample1: "Wood" } },
          { label: "shrink wrap", values: { toothpaste: "-", shampoo: "มี", sample1: "-" } },
          { label: "carton supplier", values: { toothpaste: "Box A", shampoo: "Box A", sample1: "Box A" } },
        ],
      },
  ] },
];

// ── Phase 2 · Module A — Cap sourcing & cost ─────────────────────────────────
export type MoqTier = { moq: string; price: number };
export type CapSourceType = "client" | "domestic" | "import" | "self";

export const CAP_SOURCE_LABEL: Record<CapSourceType, string> = {
  client: "ลูกค้าดีลเอง",
  domestic: "Kim หา (ในประเทศ)",
  import: "Kim หา (นำเข้า)",
  self: "ผลิตเอง",
};

export const CAP_SOURCE_TYPES: CapSourceType[] = ["client", "domestic", "import", "self"];

export type CapSupplier = {
  id: string;
  name: string;
  type: CapSourceType;
  customer: string; // "*" = general pool
  tiers: MoqTier[];
  dutyPct?: number; // import only
  shipPerUnit?: number; // import only (฿/ชิ้น)
};

export const capSuppliers: CapSupplier[] = [
  { id: "cl-pg-sh", name: "P&G ดีลตรง (Amcor)", type: "client", customer: "P&G (ยาสระผม)", tiers: [{ moq: "100k", price: 1.9 }] },
  { id: "cl-pg-tp", name: "P&G ดีลตรง (Berry)", type: "client", customer: "P&G (ยาสีฟัน)", tiers: [{ moq: "100k", price: 1.75 }] },
  { id: "dom-thaicap", name: "ไทยแคป", type: "domestic", customer: "*", tiers: [{ moq: "50k", price: 2.1 }, { moq: "100k", price: 1.95 }, { moq: "200k", price: 1.85 }] },
  { id: "dom-siam", name: "สยามพลาสติก", type: "domestic", customer: "*", tiers: [{ moq: "100k", price: 2.0 }, { moq: "250k", price: 1.88 }] },
  { id: "imp-zj", name: "Zhejiang Cap Co.", type: "import", customer: "*", tiers: [{ moq: "100k", price: 1.6 }, { moq: "300k", price: 1.45 }], dutyPct: 5, shipPerUnit: 0.12 },
  { id: "self-kim", name: "ผลิตเอง — Kim Pack", type: "self", customer: "*", tiers: [{ moq: "—", price: 1.75 }] },
];

export const capCustomers = ["P&G (ยาสระผม)", "P&G (ยาสีฟัน)"];

// ── Phase 2 · Module B — Export cost ─────────────────────────────────────────
// BR-B1 — the selected Incoterms determines which cost components are included
// in the export price. Component order = how they stack onto the goods value.
export type ExportComponent = "packing" | "shipping" | "freight" | "insurance";

export const EXPORT_COMPONENT_LABEL: Record<ExportComponent, string> = {
  packing: "ค่าบรรจุ (กล่อง + พาเลท)",
  shipping: "ขนส่งในประเทศถึงท่า",
  freight: "ค่าเฟรท (เรือ/อากาศ)",
  insurance: "ประกันภัย",
};

export type Incoterm = { key: string; label: string; includes: ExportComponent[]; note: string };
export const INCOTERMS: Incoterm[] = [
  { key: "exwork", label: "Ex-Work", includes: ["packing"], note: "บรรจุอย่างเดียว — ลูกค้ารับที่โรงงาน" },
  { key: "fob", label: "FOB", includes: ["packing", "shipping"], note: "บรรจุ + ขนส่งถึงท่าเรือต้นทาง" },
  { key: "cnf", label: "C&F (CFR)", includes: ["packing", "shipping", "freight"], note: "เพิ่มค่าเฟรท (ไม่รวมประกัน)" },
  { key: "cif", label: "CIF", includes: ["packing", "shipping", "freight", "insurance"], note: "เพิ่มค่าเฟรท + ประกันภัย" },
];

// BR-B5 / BRU-12 — three fixed pallet types, system-configured prices (not customer-specific)
export type PalletType = { key: string; label: string; price: number };
export const PALLET_TYPES: PalletType[] = [
  { key: "wood", label: "Wood", price: 280 },
  { key: "plastic", label: "Plastic", price: 420 },
  { key: "export-plastic", label: "Export Plastic", price: 650 },
];

// BR-B6 — optional shrink wrap add-on (charged per pallet)
export const SHRINK_WRAP_PRICE = 35; // ฿/พาเลท

// BR-B4 — carton (box) supplier database — same structure as the cap DB
export type CartonSupplier = {
  id: string;
  name: string;
  customer: string; // "*" = general pool
  tiers: MoqTier[]; // ฿ per carton at each MOQ tier
};
export const cartonSuppliers: CartonSupplier[] = [
  { id: "box-scg", name: "SCG Packaging", customer: "*", tiers: [{ moq: "50k", price: 6.5 }, { moq: "100k", price: 6.0 }, { moq: "200k", price: 5.6 }] },
  { id: "box-thai", name: "Thai Container", customer: "*", tiers: [{ moq: "100k", price: 6.2 }, { moq: "250k", price: 5.8 }] },
  { id: "box-pg", name: "P&G ดีลตรง (กล่อง)", customer: "P&G (ยาสระผม)", tiers: [{ moq: "100k", price: 5.9 }] },
];

// BR-B2 — shipping-detail option lists
export const FREIGHT_PORTS = ["Laem Chabang", "Bangkok Port (BKK)", "Map Ta Phut"];
export const DESTINATIONS = ["Rotterdam", "Singapore", "Hamburg", "Los Angeles", "Yokohama", "Dubai"];
export const FREIGHT_CURRENCIES = ["THB", "USD", "EUR"];

// BR-B3 / BRU-4 / BRU-5 — sea freight is charged per 40ft container
export const SEA = {
  cartonsPerContainer: 2400, // full 40ft container capacity (cartons)
  ratePerContainer: 85000, // ฿ per container
};
// air freight — charged per kg (simplified proxy for the prototype)
export const AIR = {
  ratePerKg: 240, // ฿/kg
  kgPerCarton: 12, // est. gross weight per carton
};

// CIF insurance — PLACEHOLDER rate. The real formula is a blocked dependency
// (BRD §8.3 Action Item #2 — Kim Pack to supply). Swap when the formula lands.
export const INSURANCE_RATE_PCT = 0.5; // % of (goods value + freight)

export type ExportInput = {
  incoterm: string; // Incoterm.key
  freightType: "sea" | "air";
  moqTubes: number; // order size in tubes
  tubesPerCarton: number;
  cartonsPerPallet: number;
  cartonPrice: number; // ฿/carton (from carton DB tier)
  palletKey: string;
  shrinkWrap: boolean;
  inlandShipping: number; // ฿ total inland shipping to port (FOB and above)
  goodsValue: number; // ฿ total goods value — insurance base
};

export type ExportBreakdown = {
  cartons: number;
  pallets: number;
  containers: number; // sea only (fractional when < 1 container)
  cartonCost: number;
  palletCost: number;
  shrinkCost: number;
  packingCost: number; // carton + pallet + shrink
  shippingCost: number; // inland to port
  freightCost: number; // sea/air
  insuranceCost: number;
  total: number; // sum of the components the Incoterm includes
  perTube: number;
  included: ExportComponent[];
};

// BR-B3 — freight, packing, insurance rolled into one export cost per the Incoterm.
export function computeExport(input: ExportInput): ExportBreakdown {
  const term = INCOTERMS.find((t) => t.key === input.incoterm) ?? INCOTERMS[0];
  const inc = term.includes;

  const cartons = input.tubesPerCarton > 0 ? Math.ceil(input.moqTubes / input.tubesPerCarton) : 0;
  const pallets = input.cartonsPerPallet > 0 ? Math.ceil(cartons / input.cartonsPerPallet) : 0;
  const pallet = PALLET_TYPES.find((p) => p.key === input.palletKey);

  const cartonCost = cartons * input.cartonPrice;
  const palletCost = pallets * (pallet?.price ?? 0);
  const shrinkCost = input.shrinkWrap ? pallets * SHRINK_WRAP_PRICE : 0;
  const packingCost = cartonCost + palletCost + shrinkCost;

  // BRU-4/5 — sea freight per container: < 1 container ⇒ proportional; ≥ 1 ⇒ full container each
  let containers = 0;
  let freightCost = 0;
  if (input.freightType === "sea") {
    const cap = SEA.cartonsPerContainer;
    containers = cap > 0 ? (cartons < cap ? cartons / cap : Math.ceil(cartons / cap)) : 0;
    freightCost = containers * SEA.ratePerContainer;
  } else {
    freightCost = cartons * AIR.kgPerCarton * AIR.ratePerKg;
  }

  const shippingCost = input.inlandShipping;
  const insuranceBase = input.goodsValue + (inc.includes("freight") ? freightCost : 0);
  const insuranceCost = (insuranceBase * INSURANCE_RATE_PCT) / 100;

  let total = 0;
  if (inc.includes("packing")) total += packingCost;
  if (inc.includes("shipping")) total += shippingCost;
  if (inc.includes("freight")) total += freightCost;
  if (inc.includes("insurance")) total += insuranceCost;

  const perTube = input.moqTubes > 0 ? total / input.moqTubes : 0;
  return {
    cartons, pallets, containers,
    cartonCost, palletCost, shrinkCost, packingCost,
    shippingCost, freightCost, insuranceCost,
    total, perTube, included: inc,
  };
}

export const exportCustomers = capCustomers;
