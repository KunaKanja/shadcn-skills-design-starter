// Kim Pack Costing — Phase 1 prototype config.
// Nav + list/form page definitions with mock data mirroring the real kimpai-web
// (bucketed here so thin route files stay config-driven).

export type Column = { key: string; label: string; align?: "right" };
export type Row = Record<string, string | number>;
export type FilterDef = { key: string; allLabel: string };
export type TabView = {
  cta?: string;
  createHref?: string;
  columns?: Column[];
  rows?: Row[];
  empty?: string;
};
export type ListConfig = {
  title: string;
  tabs?: string[];
  tabViews?: Record<number, TabView>; // per-tab overrides (cta/columns/rows) — e.g. tube Add-on
  filters: FilterDef[];
  cta?: string;
  createHref?: string;
  columns: Column[];
  rows: Row[];
  empty?: string;
  quotable?: boolean; // Module F — show "พิมพ์ใบเสนอราคา" in the row menu (price structure only)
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
    { label: "การลงทุน (แม่พิมพ์/อุปกรณ์)", href: "/kimpack/investment" },
    { label: "สรุป & ปรับราคา", href: "/kimpack/summary" },
    { label: "เทียบราคา", href: "/kimpack/compare" },
    { label: "ประมูล/Tender (Bidding)", href: "/kimpack/bidding" },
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
    tabViews: {
      1: {
        cta: "ตั้ง Add-on การพิมพ์",
        createHref: "/kimpack/printing-addon/new",
        columns: [
          { key: "customer", label: "ชื่อลูกค้า" },
          { key: "type", label: "ประเภทลูกค้า" },
          { key: "year", label: "ปี" },
          { key: "quarter", label: "Quarter" },
          { key: "modified", label: "วันที่แก้ไข" },
        ],
        rows: [],
        empty: "ไม่พบข้อมูล Add-on การพิมพ์",
      },
      2: {
        // การคิด Waste — global per ปี/ไตรมาส (not tied to a customer)
        cta: "ตั้งการคิด Waste",
        createHref: "/kimpack/printing-waste/new",
        columns: [
          { key: "year", label: "ปี" },
          { key: "quarter", label: "Quarter" },
          { key: "waste", label: "Waste %", align: "right" },
          { key: "scope", label: "ขอบเขต" },
          { key: "modified", label: "วันที่แก้ไข" },
        ],
        rows: [
          { year: 2026, quarter: "Q1", waste: "5%", scope: "ทุกลูกค้า (Global)", modified: "06/05/2026 - 13:42:13" },
          { year: 2026, quarter: "Q2", waste: "5%", scope: "ทุกลูกค้า (Global)", modified: "06/05/2026 - 13:42:13" },
        ],
      },
    },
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
    tabViews: {
      1: {
        cta: "ตั้ง Add-on",
        createHref: "/kimpack/tube-addon/new",
        columns: [
          { key: "customer", label: "ชื่อลูกค้า" },
          { key: "type", label: "ประเภทลูกค้า" },
          { key: "year", label: "ปี" },
          { key: "quarter", label: "Quarter" },
          { key: "modified", label: "วันที่แก้ไข" },
        ],
        rows: [],
        empty: "ไม่พบข้อมูล Add-on",
      },
    },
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
    quotable: true,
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

// Shared column sets for settings pages.
const VAR_COLS: Column[] = [
  { key: "name", label: "ชื่อตัวแปร" },
  { key: "kind", label: "ชนิดของตัวแปร" },
  { key: "units", label: "จำนวนหน่วยของตัวแปร" },
  { key: "status", label: "สถานะ" },
];
const SIMPLE_COLS: Column[] = [
  { key: "name", label: "ชื่อ" },
  { key: "status", label: "สถานะ" },
];
// Total-price variables (item 9) add a scalar ค่า column (e.g. ICIS Index = 3),
// since numeric parameters have no value slot in the plain VAR_COLS model.
const TOTAL_VAR_COLS: Column[] = [
  { key: "name", label: "ชื่อตัวแปร" },
  { key: "kind", label: "ชนิดของตัวแปร" },
  { key: "value", label: "ค่า" },
  { key: "units", label: "จำนวนหน่วยของตัวแปร" },
  { key: "status", label: "สถานะ" },
];

// Seed the option sub-table of a "ตัวเลือก" variable (item 5) — JSON-encoded on
// row.options; the settings form + getOptions() decode it. units = option count.
const optionSeed = (...names: string[]): string =>
  JSON.stringify(names.map((n) => ({ name: n, status: "เปิดใช้งาน" })));
const YESNO = ["มี", "ไม่มี"];
// Web Color palette (item 13) — shared by Color 1/2/3; prototype default.
const WEB_COLORS = ["ขาว", "ดำ", "ใส", "เงิน", "ทอง", "แดง", "น้ำเงิน", "เขียว", "เหลือง", "ตามสั่ง"];

// Single source of the 4 customer types (item 11) — customers form dropdown +
// every structure form share this list.
export const CUSTOMER_TYPES = ["ลูกค้าทั่วไป", "ลูกค้าปลีก", "ลูกค้าพิเศษ", "ลูกค้าสถาบัน"];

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
      { name: "ประเภทการพิมพ์", kind: "ตัวเลือก", units: 6, status: "เปิดใช้งาน", options: optionSeed("Offset", "Silkscreen", "Digital", "Gravure", "Flexo", "Letterpress") },
      { name: "เคลือบเงา", kind: "ตัวเลือก", units: 4, status: "เปิดใช้งาน", options: optionSeed("Matte", "Gloss", "Soft touch", "Spot UV") },
      { name: "Silkscreen", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed(...YESNO) },
      { name: "Cold stamp", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed(...YESNO) },
      { name: "Hot stamp", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed(...YESNO) },
      { name: "Hologram", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed(...YESNO) },
      { name: "Add-ons", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed(...YESNO) },
      { name: "Test1", kind: "ป้อนข้อความ", units: 1, status: "เปิดใช้งาน" },
      { name: "MOQ Test-UAT", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน", options: optionSeed("5,000", "10,000", "20,000") },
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
      { name: "ลูกค้าตัวอย่าง 2", type: "ลูกค้าปลีก", status: "ปิดใช้งาน" },
      { name: "ลูกค้าตัวอย่าง 1", type: "ลูกค้าสถาบัน", status: "เปิดใช้งาน" },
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
  // ── ตัวแปร X — variable-definition pages (name / kind / #options / status) ──
  "web-parameters": {
    title: "ตัวแปร Web",
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่มตัวแปร",
    columns: VAR_COLS,
    // Full Web variable set (item 6) — Layers/Thickness options mirror web-form's
    // real lists; Color 1 + full Color option lists are refined in item 13.
    rows: [
      { name: "Laminate", kind: "ตัวเลือก", units: 5, status: "เปิดใช้งาน" },
      { name: "Layers 1", kind: "ตัวเลือก", units: 8, status: "เปิดใช้งาน", options: optionSeed("LLDPE", "LLDPE-HDPE", "MLLDPE", "MLLDPE-HDPE", "MLLDPE-HDPE-EXP", "Transparent-HDPE", "MPET", "PET") },
      { name: "Layers 2", kind: "ตัวเลือก", units: 6, status: "เปิดใช้งาน", options: optionSeed("Non EVOH", "EVOH 5 mc.", "EVOH 8 mc.", "EVOH 15 mc.", "EVOH 20 mc.", "EVOH 25 mc.") },
      { name: "Layers 3", kind: "ตัวเลือก", units: 1, status: "เปิดใช้งาน", options: optionSeed("PCR") },
      { name: "Total Thickness", kind: "ตัวเลือก", units: 17, status: "เปิดใช้งาน", options: optionSeed("200/12", "250/12", "302/12", "350/12", "285/20", "175", "210", "220", "240", "250", "280", "300", "340", "350", "380", "400", "420") },
      // item 13 — Color 1/2/3 share a full color palette (prototype default,
      // pending Kim Pack's real color master). Color % stays a numeric input.
      { name: "Color 1", kind: "ตัวเลือก", units: 10, status: "เปิดใช้งาน", options: optionSeed(...WEB_COLORS) },
      { name: "Color 2", kind: "ตัวเลือก", units: 10, status: "เปิดใช้งาน", options: optionSeed(...WEB_COLORS) },
      { name: "Color 3", kind: "ตัวเลือก", units: 10, status: "เปิดใช้งาน", options: optionSeed(...WEB_COLORS) },
      { name: "Color %", kind: "ป้อนข้อความ", units: 0, status: "เปิดใช้งาน" },
      { name: "Web Add-on", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน" },
    ],
  },
  "tube-parameters": {
    title: "ตัวแปรหลอด",
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่มตัวแปร",
    columns: VAR_COLS,
    // Structural tube variables (item 7) — Shoulder/Neck types; add-on rows kept.
    rows: [
      { name: "ชนิดไหล่", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน", options: optionSeed("standard", "oval", "flat") },
      { name: "ชนิดคอหลอด", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed("white", "red") },
      { name: "Top Seal", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed(...YESNO) },
      { name: "Cap Closed", kind: "ตัวเลือก", units: 2, status: "เปิดใช้งาน", options: optionSeed(...YESNO) },
      { name: "ค่า End seal", kind: "ป้อนข้อความ", units: 0, status: "เปิดใช้งาน" },
    ],
  },
  "cap-parameters": {
    title: "ตัวแปรฝา",
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่มตัวแปร",
    columns: VAR_COLS,
    // Full cap spec set (item 8) — 9 fields moved out of capSuppliers dies; option
    // lists mirror cap-form's SPEC_FIELDS (a superset of the dies' values). รหัสฝา
    // + ซัพพลายเออร์ mirror the capSuppliers catalog (SKUs / supplier names).
    rows: [
      { name: "รหัสฝา", kind: "ตัวเลือก", units: 9, status: "เปิดใช้งาน", options: optionSeed("AM-FT28-WH", "AM-DT35-CL", "TC-FT28-STD", "TC-SC22-BLK", "SP-FT35-WH", "ZJ-SC28-WH", "ZJ-NZ15", "KP-FT28-WH", "KP-SC22-PCR") },
      { name: "ประเภทฝา", kind: "ตัวเลือก", units: 5, status: "เปิดใช้งาน", options: optionSeed("Flip-top", "Screw", "Small screw cap", "Disc-top", "Nozzle") },
      { name: "ซัพพลายเออร์", kind: "ตัวเลือก", units: 6, status: "เปิดใช้งาน", options: optionSeed("P&G ดีลตรง (Amcor)", "P&G ดีลตรง (Berry)", "ไทยแคป", "สยามพลาสติก", "Zhejiang Cap Co.", "ผลิตเอง — Kim Pack") },
      { name: "รูปทรง", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน", options: optionSeed("กลม", "วงรี", "เหลี่ยม") },
      { name: "สี", kind: "ตัวเลือก", units: 5, status: "เปิดใช้งาน", options: optionSeed("ขาว", "ดำ", "ใส", "ไม้", "ตามสั่ง") },
      { name: "% ปริมาณสี", kind: "ตัวเลือก", units: 4, status: "เปิดใช้งาน", options: optionSeed("2%", "3%", "4.5%", "5%") },
      { name: "พื้นผิว", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน", options: optionSeed("Gloss", "Matte", "Soft touch") },
      { name: "วัสดุ", kind: "ตัวเลือก", units: 4, status: "เปิดใช้งาน", options: optionSeed("PP", "HDPE", "BioPP", "PCR") },
      { name: "ขนาด orifice", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน", options: optionSeed("1.5", "2.0", "2.5") },
      { name: "Rebate", kind: "ป้อนข้อความ", units: 0, status: "เปิดใช้งาน" },
      { name: "Cap Waste", kind: "ป้อนข้อความ", units: 0, status: "เปิดใช้งาน" },
    ],
  },
  "total-price-parameters": {
    title: "ตัวแปรโครงสร้างราคารวม",
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่มตัวแปร",
    columns: TOTAL_VAR_COLS,
    // 11 total-price-structure variables (item 9) + the existing Margin/Export.
    // ICIS Index (ค่า) drives webIcisPct in buildQuarterCost. Type variables with
    // no known option list yet are left empty for the user to fill in the form.
    rows: [
      { name: "ลักษณะการเดินหลอด", kind: "ตัวเลือก", units: 0, status: "เปิดใช้งาน" },
      { name: "ประเภท Shoulder", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน", options: optionSeed("standard", "oval", "flat") },
      { name: "การปิดหลอด", kind: "ตัวเลือก", units: 0, status: "เปิดใช้งาน" },
      { name: "ลักษณะฝา", kind: "ตัวเลือก", units: 3, status: "เปิดใช้งาน", options: optionSeed("Hot stamp", "Cold stamp", "ไม่มี") },
      { name: "ค่าทำหลอด", kind: "ป้อนข้อความ", value: "", units: 0, status: "เปิดใช้งาน" },
      { name: "ค่า expense", kind: "ป้อนข้อความ", value: "", units: 0, status: "เปิดใช้งาน" },
      { name: "ค่าฝา", kind: "ป้อนข้อความ", value: "", units: 0, status: "เปิดใช้งาน" },
      { name: "ค่า Shrink", kind: "ป้อนข้อความ", value: "", units: 0, status: "เปิดใช้งาน" },
      { name: "ค่าชุปฝา", kind: "ป้อนข้อความ", value: "", units: 0, status: "เปิดใช้งาน" },
      { name: "Code and color cap", kind: "ตัวเลือก", units: 0, status: "เปิดใช้งาน" },
      { name: "ICIS Index", kind: "ป้อนข้อความ", value: "3", units: 0, status: "เปิดใช้งาน" },
      { name: "Margin %", kind: "ป้อนข้อความ", value: "", units: 0, status: "เปิดใช้งาน" },
      { name: "Export Cost", kind: "ตัวเลือก", units: 4, status: "เปิดใช้งาน" },
    ],
  },
  // ── option-list pages — these DRIVE form dropdowns (see settingNames/settingRows) ──
  laminate: {
    title: "ตั้งค่า Laminate web",
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่ม Laminate",
    columns: SIMPLE_COLS,
    rows: [
      { name: "ABL(ขาว)", status: "เปิดใช้งาน" },
      { name: "ABL(ใส)", status: "เปิดใช้งาน" },
      { name: "PBL", status: "เปิดใช้งาน" },
      { name: "rPBL", status: "เปิดใช้งาน" },
      { name: "Transparent Web(Clear)", status: "เปิดใช้งาน" },
    ],
  },
  diameter: {
    title: "ตั้งค่า Diameter",
    filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
    cta: "เพิ่ม Diameter",
    // BR — item 1: each diameter carries the flat web width (mm) consumed per tube,
    // used to derive จำนวนหลอด/ตรม in the web form (tubes/sqm = 1e6 / (width × ความยาว)).
    columns: [
      { key: "name", label: "Diameter" },
      { key: "width", label: "หน้ากว้าง Web/หลอด (mm)", align: "right" },
      { key: "status", label: "สถานะ" },
    ],
    rows: [
      { name: "ø13", width: 45, status: "เปิดใช้งาน" },
      { name: "ø19", width: 63, status: "เปิดใช้งาน" },
      { name: "ø22", width: 72, status: "เปิดใช้งาน" },
      { name: "ø25", width: 82, status: "เปิดใช้งาน" },
      { name: "ø28", width: 91, status: "เปิดใช้งาน" },
      { name: "ø30", width: 97, status: "เปิดใช้งาน" },
      { name: "ø35", width: 113, status: "เปิดใช้งาน" },
      { name: "ø40", width: 129, status: "เปิดใช้งาน" },
      { name: "ø50", width: 160, status: "เปิดใช้งาน" },
    ],
  },
  moq: {
    title: "ตั้งค่า MOQ",
    // Per-customer MOQ tier sets (item 10) — filter by ลูกค้า to manage one set.
    filters: [
      { key: "customer", allLabel: "ลูกค้าทั้งหมด" },
      { key: "status", allLabel: "สถานะทั้งหมด" },
    ],
    cta: "เพิ่ม MOQ",
    columns: [
      { key: "customer", label: "ลูกค้า" },
      { key: "name", label: "MOQ" },
      { key: "status", label: "สถานะ" },
    ],
    rows: [
      // ลูกค้าทั่วไป — 4 tiers
      { customer: "P&G (ยาสระผม)", name: "5,000", status: "เปิดใช้งาน" },
      { customer: "P&G (ยาสระผม)", name: "10,000", status: "เปิดใช้งาน" },
      { customer: "P&G (ยาสระผม)", name: "20,000", status: "เปิดใช้งาน" },
      { customer: "P&G (ยาสระผม)", name: "25,000", status: "เปิดใช้งาน" },
      // ลูกค้าพิเศษ — 3 tiers
      { customer: "P&G (ยาสีฟัน)", name: "50,000", status: "เปิดใช้งาน" },
      { customer: "P&G (ยาสีฟัน)", name: "100,000", status: "เปิดใช้งาน" },
      { customer: "P&G (ยาสีฟัน)", name: "300,000", status: "เปิดใช้งาน" },
    ],
  },
};

// Retained for the getSettingsConfig fallback (any section not defined above).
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
          { label: "Silkscreen", type: "select", required: true },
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

// ── Structure records (item 1) — which store slots back each list section, one
// slot per tab. The store persists these so save→list→refresh→edit/delete works.
export const STRUCT_SLOTS: Record<string, string[]> = {
  printing: ["printing", "printing-addon", "printing-waste"],
  web: ["web"],
  tube: ["tube", "tube-addon"],
};

// Demo/seed rows for a slot — merged into the store on first load so the list is
// not empty, then fully store-backed (editable/deletable/persistent).
export function structSeed(slot: string): Row[] {
  switch (slot) {
    case "printing": return LIST.printing.rows;
    case "printing-addon": return LIST.printing.tabViews?.[1]?.rows ?? [];
    case "printing-waste": return LIST.printing.tabViews?.[2]?.rows ?? [];
    case "web": return LIST.web.rows;
    case "tube": return LIST.tube.rows;
    case "tube-addon": return LIST.tube.tabViews?.[1]?.rows ?? [];
    default: return [];
  }
}

// All settings sections that have a real config (used for static params + nav).
export const SETTINGS_SECTIONS = Object.keys(SETTINGS);

export function getSettingsConfig(section: string): ListConfig {
  const base =
    SETTINGS[section] ?? {
      title: SETTINGS_TITLES[section] ?? section,
      filters: [{ key: "status", allLabel: "สถานะทั้งหมด" }],
      cta: "เพิ่มข้อมูล",
      columns: SIMPLE_COLS,
      rows: [],
      empty: "อยู่ระหว่างจัดทำใน prototype (อ้างอิงจากระบบจริง)",
    };
  // Every settings page shares one generic add/edit form route.
  return { ...base, createHref: `/kimpack/settings/${section}/new` };
}

// Seed rows for a settings section (merged with user-added rows in the store).
export function settingsSeed(section: string): Row[] {
  return SETTINGS[section]?.rows ?? [];
}
export function settingsColumns(section: string): Column[] {
  return (SETTINGS[section] ?? { columns: SIMPLE_COLS }).columns;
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

// ── โครงสร้างราคารวม /price — MOQ-tiered cost assembly (item 2) ───────────────
// Assembles the 4 net component costs (ค่าพิมพ์ / Web / ทำหลอด / ฝา) per
// customer×ปี×ไตรมาส into a per-MOQ price. Seed data (prototype) until the four
// structure forms persist into a shared store — clearly labelled ประมาณการ in UI.
export const PRICE_MOQ_TIERS = ["5,000", "10,000", "20,000", "25,000"];
export type PriceComponentKey = "printing" | "web" | "tube" | "cap";
export const PRICE_COMPONENTS: { key: PriceComponentKey; label: string }[] = [
  { key: "printing", label: "ค่าพิมพ์สุทธิ" },
  { key: "web", label: "ค่า Web (สุทธิ)" },
  { key: "tube", label: "ค่าทำหลอดสุทธิ" },
  { key: "cap", label: "ค่าฝาสุทธิ" },
];

export type QuarterCost = {
  id: string;
  customer: string;
  year: string;
  quarter: string;
  webIcisPct: number; // ICIS Net Change % applied to the Web component
  components: Record<PriceComponentKey, number[]>; // net ฿/หลอด, aligned to moqTiers
  marginPct: number[]; // %กำไร per MOQ
  wastePct: number[]; // %Variable Waste per MOQ
  moqTiers?: string[]; // per-customer MOQ set (item 10); defaults to PRICE_MOQ_TIERS
};

export const quarterCosts: QuarterCost[] = [
  {
    id: "sh-2026-q1", customer: "P&G (ยาสระผม)", year: "2026", quarter: "Q1", webIcisPct: 0,
    components: {
      printing: [1.12, 0.98, 0.88, 0.85], web: [3.10, 2.88, 2.74, 2.70],
      tube: [1.68, 1.54, 1.44, 1.41], cap: [2.08, 1.96, 1.88, 1.86],
    },
    marginPct: [18, 15, 12, 12], wastePct: [6, 5, 4, 4],
  },
  {
    id: "sh-2026-q2", customer: "P&G (ยาสระผม)", year: "2026", quarter: "Q2", webIcisPct: 2.0,
    components: {
      printing: [1.14, 1.00, 0.90, 0.87], web: [3.18, 2.95, 2.80, 2.76],
      tube: [1.70, 1.56, 1.46, 1.43], cap: [2.10, 1.98, 1.90, 1.88],
    },
    marginPct: [18, 15, 12, 12], wastePct: [6, 5, 4, 4],
  },
  {
    id: "sh-2026-q3", customer: "P&G (ยาสระผม)", year: "2026", quarter: "Q3", webIcisPct: 4.2,
    components: {
      printing: [1.16, 1.02, 0.92, 0.89], web: [3.30, 3.06, 2.90, 2.86],
      tube: [1.73, 1.58, 1.48, 1.45], cap: [2.14, 2.02, 1.94, 1.92],
    },
    marginPct: [18, 15, 12, 12], wastePct: [6, 5, 4, 4],
  },
  {
    id: "tp-2026-q2", customer: "P&G (ยาสีฟัน)", year: "2026", quarter: "Q2", webIcisPct: 2.0,
    components: {
      printing: [0.98, 0.86, 0.78, 0.75], web: [2.80, 2.60, 2.48, 2.44],
      tube: [1.58, 1.44, 1.36, 1.33], cap: [1.92, 1.82, 1.75, 1.73],
    },
    marginPct: [16, 14, 11, 11], wastePct: [6, 5, 4, 4],
  },
];

export const PREV_QUARTER: Record<string, string> = { Q2: "Q1", Q3: "Q2", Q4: "Q3" };

export function findQuarterCost(customer: string, year: string, quarter: string): QuarterCost | undefined {
  return quarterCosts.find((q) => q.customer === customer && q.year === year && q.quarter === quarter);
}

export type AssembledTier = {
  moq: string;
  printing: number; web: number; tube: number; cap: number;
  subtotal: number; // net cost ฿/หลอด (4 components, incl. Web ICIS)
  wastePct: number; marginPct: number;
  beforeAdjust: number; // ราคาก่อนปรับ ฿/หลอด
};

// Assemble per-MOQ prices. margin/waste can be overridden (editable on the page).
// MOQ axis is the record's per-customer set (item 10); seed component arrays clamp
// to their last value when a customer defines more tiers than the seed carries.
export function assembleQuarter(qc: QuarterCost, marginPct?: number[], wastePct?: number[]): AssembledTier[] {
  const at = (arr: number[], i: number) => arr[i] ?? arr[arr.length - 1] ?? 0;
  return (qc.moqTiers ?? PRICE_MOQ_TIERS).map((moq, i) => {
    const printing = at(qc.components.printing, i);
    const web = at(qc.components.web, i) * (1 + (qc.webIcisPct || 0) / 100);
    const tube = at(qc.components.tube, i);
    const cap = at(qc.components.cap, i);
    const subtotal = printing + web + tube + cap;
    const w = at(wastePct ?? qc.wastePct, i);
    const m = at(marginPct ?? qc.marginPct, i);
    const beforeAdjust = subtotal * (1 + w / 100) * (1 + m / 100);
    return { moq, printing, web, tube, cap, subtotal, wastePct: w, marginPct: m, beforeAdjust };
  });
}

// Same customer/year, previous quarter — for the QoQ comparison column.
export function prevQuarterAssembled(qc: QuarterCost): AssembledTier[] | null {
  const pq = PREV_QUARTER[qc.quarter];
  if (!pq) return null;
  const prev = findQuarterCost(qc.customer, qc.year, pq);
  return prev ? assembleQuarter(prev) : null;
}

// BR-C2 / C5 — price-adjustment overlay + history, keyed by quarterCost id.
// The overlay (ICIS + ± per component) sits ON TOP of the assembled cost at a
// reference MOQ, never mutating the base (non-destructive snapshots).
export const qAdjustmentSeed: Record<string, AdjustmentEntry[]> = {
  "sh-2026-q2": [
    { id: "qa1", month: "พ.ค. 2026", by: "คุณมะปราง", icis: 0, adj: { printing: -3 }, note: "ลด Printing ชั่วคราว" },
  ],
  "sh-2026-q3": [
    { id: "qa2", month: "ก.ค. 2026", by: "คุณมะปราง", icis: 2, adj: {}, note: "ICIS เพิ่มระหว่างไตรมาส" },
  ],
};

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
          { label: "Silkscreen", values: { toothpaste: "-", shampoo: "มี", sample1: "มี" } },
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

// A concrete cap SKU / die held by a supplier. Selecting one in the cap form
// auto-fills the structure spec + MOQ price ladder (see BRU — "ดึงค่าที่มีอยู่มาเติม").
// `spec` is keyed by the cap-form SPEC_FIELDS keys so it maps 1:1 into the form.
export type CapDie = {
  sku: string; // supplier SKU / part number (also the die code shown to the user)
  dieNo?: string; // mould / die number, if the supplier tracks it separately
  spec: Record<string, string>; // capType, diameter, color, material, waste, …
  tiers: MoqTier[]; // MOQ → price ladder for this die
};

export type CapSupplier = {
  id: string;
  name: string;
  type: CapSourceType;
  customer: string; // "*" = general pool
  tiers: MoqTier[];
  dutyPct?: number; // import only
  shipPerUnit?: number; // import only (฿/ชิ้น)
  dies?: CapDie[]; // catalog of pre-priced SKUs/dies to pull values from
};

export const capSuppliers: CapSupplier[] = [
  {
    id: "cl-pg-sh",
    name: "P&G ดีลตรง (Amcor)",
    type: "client",
    customer: "P&G (ยาสระผม)",
    tiers: [{ moq: "100k", price: 1.9 }],
    dies: [
      {
        sku: "AM-FT28-WH",
        dieNo: "D-1042",
        spec: { capType: "Flip-top", diameter: "28", shape: "กลม", color: "ขาว", colorDosage: "3%", surface: "Gloss", material: "PP", feature: "ไม่มี", waste: "3" },
        tiers: [{ moq: "100k", price: 1.9 }, { moq: "300k", price: 1.82 }],
      },
      {
        sku: "AM-DT35-CL",
        dieNo: "D-1088",
        spec: { capType: "Disc-top", diameter: "35", shape: "กลม", color: "ใส", colorDosage: "2%", surface: "Gloss", material: "PP", feature: "ไม่มี", waste: "3.5" },
        tiers: [{ moq: "100k", price: 2.14 }],
      },
    ],
  },
  { id: "cl-pg-tp", name: "P&G ดีลตรง (Berry)", type: "client", customer: "P&G (ยาสีฟัน)", tiers: [{ moq: "100k", price: 1.75 }] },
  {
    id: "dom-thaicap",
    name: "ไทยแคป",
    type: "domestic",
    customer: "*",
    tiers: [{ moq: "50k", price: 2.1 }, { moq: "100k", price: 1.95 }, { moq: "200k", price: 1.85 }],
    dies: [
      {
        sku: "TC-FT28-STD",
        dieNo: "TC-28A",
        spec: { capType: "Flip-top", diameter: "28", shape: "กลม", color: "ขาว", colorDosage: "3%", surface: "Gloss", material: "PP", feature: "ไม่มี", waste: "4" },
        tiers: [{ moq: "50k", price: 2.1 }, { moq: "100k", price: 1.95 }, { moq: "200k", price: 1.85 }],
      },
      {
        sku: "TC-SC22-BLK",
        dieNo: "TC-22S",
        spec: { capType: "Screw", diameter: "22", shape: "กลม", color: "ดำ", colorDosage: "4.5%", surface: "Matte", material: "HDPE", feature: "ไม่มี", waste: "4" },
        tiers: [{ moq: "50k", price: 1.7 }, { moq: "100k", price: 1.55 }],
      },
    ],
  },
  {
    id: "dom-siam",
    name: "สยามพลาสติก",
    type: "domestic",
    customer: "*",
    tiers: [{ moq: "100k", price: 2.0 }, { moq: "250k", price: 1.88 }],
    dies: [
      {
        sku: "SP-FT35-WH",
        dieNo: "SP-35F",
        spec: { capType: "Flip-top", diameter: "35", shape: "กลม", color: "ขาว", colorDosage: "3%", surface: "Soft touch", material: "PP", feature: "Hot stamp", waste: "4.5" },
        tiers: [{ moq: "100k", price: 2.0 }, { moq: "250k", price: 1.88 }],
      },
    ],
  },
  {
    id: "imp-zj",
    name: "Zhejiang Cap Co.",
    type: "import",
    customer: "*",
    tiers: [{ moq: "100k", price: 1.6 }, { moq: "300k", price: 1.45 }],
    dutyPct: 5,
    shipPerUnit: 0.12,
    dies: [
      {
        sku: "ZJ-SC28-WH",
        dieNo: "ZJ-28",
        spec: { capType: "Screw", diameter: "28", shape: "กลม", color: "ขาว", colorDosage: "2%", surface: "Gloss", material: "PP", feature: "ไม่มี", waste: "5" },
        tiers: [{ moq: "100k", price: 1.6 }, { moq: "300k", price: 1.45 }],
      },
      {
        sku: "ZJ-NZ15",
        dieNo: "ZJ-15N",
        spec: { capType: "Nozzle", diameter: "15", shape: "กลม", color: "ขาว", colorDosage: "2%", surface: "Gloss", material: "PP", orifice: "1.5", feature: "ไม่มี", waste: "5" },
        tiers: [{ moq: "100k", price: 1.35 }, { moq: "300k", price: 1.2 }],
      },
    ],
  },
  {
    id: "self-kim",
    name: "ผลิตเอง — Kim Pack",
    type: "self",
    customer: "*",
    tiers: [{ moq: "—", price: 1.75 }],
    dies: [
      {
        sku: "KP-FT28-WH",
        dieNo: "KP-28F",
        spec: { capType: "Flip-top", diameter: "28", shape: "กลม", color: "ขาว", colorDosage: "3%", surface: "Gloss", material: "PP", feature: "ไม่มี", waste: "3" },
        tiers: [{ moq: "50k", price: 1.85 }, { moq: "100k", price: 1.75 }, { moq: "300k", price: 1.62 }],
      },
      {
        sku: "KP-SC22-PCR",
        dieNo: "KP-22S",
        spec: { capType: "Screw", diameter: "22", shape: "กลม", color: "ตามสั่ง", colorDosage: "5%", surface: "Matte", material: "PCR", feature: "ไม่มี", waste: "3.5" },
        tiers: [{ moq: "50k", price: 2.0 }, { moq: "100k", price: 1.9 }],
      },
    ],
  },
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

// Tube Add-on items (การตั้ง Add-on หน้าโครงสร้างหลอด) — charged ฿/Tube, from the real app.
// "ค่าสี" (color cost) feeds ค่าทำหลอดสุทธิ alongside the other add-ons (see tubeNetPerTube).
export const TUBE_ADDONS = ["Top Seal", "Cap Closed", "ค่าใช้ Microscope", "ค่า End seal", "ค่า AA", "ค่าสี"];

// Printing Add-on items (การตั้ง Add-on หน้าข้อมูลการพิมพ์) — each stores ฿/หลอด
// (not just มี/ไม่มี). Silver Ink / Primer-Coating / Others extend the real app's set.
export const PRINTING_ADDONS = [
  "Silkscreen", "Cold stamp", "Hot stamp", "Hologram", "Silver Ink", "Primer/Coating", "Others",
];

// ── Phase 3 · Module F — Quotation output (general customers only · BRU-9) ────
// Static content transcribed from Kim Pack's official quotation template
// (ตัวอย่างใบเสนอราคาลูกค้าทั่วไป). Dynamic bits (customer, date, doc no, prices,
// adjustment %) are composed from the selected price structure.
export const QUOTATION_COMPANY = {
  name: "บริษัท คิมแพ็ค จำกัด",
  nameEn: "KIM PACK CO.,LTD.",
  office:
    "สำนักงาน: 1741 ถ.จันทน์ แขวงทุ่งมหาเมฆ เขตสาทร กรุงเทพ 10120 โทร: (662) 213-2351-60 Fax: (662) 678-3423",
  branch:
    "สาขาที่ออกใบกำกับภาษีคือ สาขาที่ 00001 เลขที่ 85/4 หมู่ที่ 1 ต.หอมศีล อ.บางปะกง จ.ฉะเชิงเทรา 24180 โทร.(038) 842758-63 Fax: (038) 570862-3",
};

export const QUOTATION_SUBJECT = "เสนอราคาหลอดลามิเนท";

export const QUOTATION_INTRO =
  "เนื่องมาจากสถานการณ์ราคาวัตถุดิบที่เพิ่มขึ้น ทางบริษัทฯ จึงมีความจำเป็นที่จะขอปรับราคาสินค้าสำหรับการส่งมอบในช่วงถัดไป ทั้งนี้ราคาอาจจะมีการเปลี่ยนแปลงตามการปรับขึ้น-ลงของวัตถุดิบ และหรือค่าใช้จ่ายอื่นๆ บริษัท คิมแพ็คฯ จึงขอเสนอราคาดังนี้";

export const QUOTATION_MOQ_COLS = ["10K", "15K", "20K", "30K", "40K", "50K", "100K", "200K", "300K"];

export const QUOTATION_TERMS: { label: string; value: string }[] = [
  { label: "อาร์ตเวิร์ก", value: "ลูกค้าเป็นผู้จัดทำ" },
  { label: "การส่งมอบ", value: "ระยะเวลาในการส่งมอบสินค้าภายใน 30 วัน หลังจากลูกค้าอนุมัติ" },
  { label: "จำนวนสินค้าที่ส่งมอบ", value: "จำนวนส่งมอบ ( + 10% จาก PO)" },
  { label: "เงื่อนไขการชำระเงิน", value: "ภายใน 60 วัน นับตั้งแต่วันส่งมอบสินค้า" },
];

export const QUOTATION_SIGNERS: { name: string; role: string }[] = [
  { name: "สุมิตรา พยาเวช", role: "ผู้จัดทำราคา" },
  { name: "ภูริภัส หงษ์สามารถ", role: "ฝ่ายขาย" },
  { name: "จรีกุล แพงาม", role: "หัวหน้าฝ่ายขาย" },
];

export const QUOTATION_NOTES: string[] = [
  "กรณีการสั่งซื้อไม่เป็นไปตามเงื่อนไขดังกล่าวข้างต้น ทางบริษัทฯ อาจมีการเปลี่ยนแปลงราคาอีกครั้ง",
  "บริษัทขอสงวนสิทธิ์ในการเรียกชำระค่าสินค้าที่ยังคงค้างเป็นระยะเวลาเกิน 3 เดือนขึ้นไป นับตั้งแต่วันที่มีการส่งมอบสินค้าครั้งสุดท้ายของรอบระยะเวลาที่กำหนดข้างต้น",
  "ในการ PROOF ครั้งแรก ทางบริษัทฯจะเป็นผู้รับผิดชอบในค่าใช้จ่าย แต่ถ้ามีการแก้ไขเปลี่ยนแปลงของทางท่าน บริษัทฯมีความจำเป็นที่จะขอคิดค่าใช้จ่ายเพิ่มเติมต่อการ PROOF 1 ครั้ง",
  "กรณีที่ทางลูกค้ามีการเปลี่ยนแปลงสูตรของตัวยา หรือผลิตภัณฑ์ไปจากเดิม ควรจะมีการทดลอง (Stability Test) เพื่อดูปฏิกิริยาระหว่างน้ำยากับหลอดเป็นเวลา 6 เดือนก่อนนำไปใช้",
  "ทางบริษัทฯ จะรับผิดชอบต่อความเสียหายของผลิตภัณฑ์ หากผลิตภัณฑ์ไม่สอดคล้องกับข้อกำหนดที่ตกลงกันเท่านั้น",
  "การรับแจ้งสินค้ามีปัญหาคุณภาพกรุณาแจ้งกลับภายใน 1 เดือนหลังจากรับสินค้า หลังจากนั้นถือว่าลูกค้ายอมรับคุณภาพแล้ว",
];

// Prototype MOQ price curve — real per-MOQ pricing isn't in the data model yet,
// so we spread the structure's per-tube total across the MOQ columns with a
// simple volume-discount factor. Marked as ประมาณการ in the UI.
const MOQ_FACTOR: Record<string, number> = {
  "10K": 1.18, "15K": 1.12, "20K": 1.08, "30K": 1.04, "40K": 1.02,
  "50K": 1.0, "100K": 0.95, "200K": 0.9, "300K": 0.86,
};
export function quotationMoqPrices(perTubeBase: number): { moq: string; price: number }[] {
  return QUOTATION_MOQ_COLS.map((m) => ({ moq: m, price: perTubeBase * (MOQ_FACTOR[m] ?? 1) }));
}

export type QuotationData = {
  docNo: string;
  customer: string;
  contact: string;
  year: string;
  quarter: string;
  structureName: string;
  perTubeBase: number;
  tubeBase: number; // per-tube price excluding cap (หลอด)
  capBase: number; // cap component (ฝา)
  webSpec: string[]; // ชนิด WEB / งานพิมพ์ / ฝา
  productSpec: string[]; // left column spec lines
  remarks: string[]; // หมายเหตุ column
  adjustments: { label: string; tube: number; cap: number }[]; // ICIS/manual overlay rows
  icisPct: number; // BR-F2 / BRU-10 — shown when an adjustment exists
};

// Compose quotation data from a price row + its matching price structure (Module C).
export function buildQuotation(row: { name?: string; customer?: string; year?: string | number; quarter?: string }): QuotationData {
  const customer = String(row.customer ?? "-");
  const quarter = String(row.quarter ?? "-");
  const year = String(row.year ?? "-");
  const struct = priceStructures.find((s) => s.customer === customer && s.quarter === quarter);
  const perTubeBase = struct ? struct.groups.reduce((sum, g) => sum + groupBase(g), 0) : 4.5;
  const capBase = struct ? groupBase(struct.groups.find((g) => g.key === "cap") ?? { key: "", label: "", children: [] }) : 1.9;
  const tubeBase = perTubeBase - capBase;

  const seed = struct ? adjustmentHistorySeed[struct.id] ?? [] : [];
  const latest = seed[seed.length - 1];
  const icisPct = latest?.icis ?? 0;
  // tube = web+printing+tube components; cap = cap component (matches template's หลอด/ฝา split)
  const adjTube = latest?.adj ? (latest.adj.printing ?? 0) + (latest.adj.web ?? 0) + (latest.adj.tube ?? 0) : 0;
  const adjCap = latest?.adj ? latest.adj.cap ?? 0 : 0;

  // deterministic 5-digit doc number from customer+quarter (name may be Thai)
  const seq = String(
    `${customer}${quarter}${year}`.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 100000,
  ).padStart(5, "0");
  return {
    docNo: `KIM69/${seq}`,
    customer,
    contact: "คุณลูกค้า",
    year,
    quarter,
    structureName: row.name && row.name !== "-" ? row.name : "โครงสร้างราคารวม",
    perTubeBase,
    tubeBase,
    capBase,
    webSpec: [
      "PBL380 (LLDPE) EVOH 15 mc.",
      "พิมพ์ 6 สี + Gloss Vanish / Digital Print",
      "ต่อคอ Compression สีขาว",
      "Flip Top Cap Dia.35 mm. สีขาว (KPL)",
    ],
    productSpec: [
      "Tube+Cap Toothpaste 50 g",
      "Dia.35mm. (113*121.71 mm.)",
      "ราคาดังกล่าวรวมราคาฝาแล้ว",
    ],
    remarks: ["มี Seal foil ปากหลอด", "ไม่มี Shrink Cap", "ไม่มี insert"],
    adjustments: [
      { label: "ราคาช่วงสภาวะปกติ", tube: 0, cap: 0 },
      { label: "หลังปรับราคา (overlay ปัจจุบัน)", tube: adjTube, cap: adjCap },
    ],
    icisPct,
  };
}

// ── Phase 3 · Module D — Investment (tooling/equipment amortisation) ─────────
// BR-D1/D2, BRU-11 — PMT-based amortisation → monthly cost per unit; multiple
// items per order. The exact formula is a blocked dependency (BRD §8.3 #5 —
// Kim Pack's Excel reference). We use the standard Excel PMT; the rate is a
// placeholder until the reference file lands (must match their model at UAT).
export const INVESTMENT_DEFAULT_RATE_PCT = 6; // annual %, placeholder
export const INVESTMENT_TERMS = [12, 24, 36, 48, 60]; // amortisation period (months)

export type InvestItem = { name: string; amount: number; termMonths: number; ratePct: number };

// Excel PMT — monthly payment to amortise `principal` over `n` months at annual `ratePct`.
export function pmt(principal: number, annualRatePct: number, n: number): number {
  if (n <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export type InvestBreakdown = {
  rows: { item: InvestItem; monthly: number }[];
  totalPrincipal: number;
  totalMonthly: number; // sum of monthly PMT
  perUnit: number; // totalMonthly ÷ monthly production volume (฿/หลอด)
};

export function computeInvestment(items: InvestItem[], monthlyVolume: number): InvestBreakdown {
  const rows = items.map((item) => ({ item, monthly: pmt(item.amount, item.ratePct, item.termMonths) }));
  const totalPrincipal = items.reduce((s, i) => s + i.amount, 0);
  const totalMonthly = rows.reduce((s, r) => s + r.monthly, 0);
  const perUnit = monthlyVolume > 0 ? totalMonthly / monthlyVolume : 0;
  return { rows, totalPrincipal, totalMonthly, perUnit };
}

export const investmentCustomers = capCustomers;

// Thai Buddhist date: "15 มิถุนายน 2569"
const TH_MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];
export function thaiDate(d: Date): string {
  return `${d.getDate()} ${TH_MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`;
}
