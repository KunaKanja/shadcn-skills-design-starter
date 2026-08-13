// Lightweight client-side persistence for the prototype (localStorage).
// Real backend lands in the dev phase; this makes the save → list loop work.

import type { Row, QuarterCost } from "./config";
import { settingsSeed, structSeed, PRICE_MOQ_TIERS, SETTINGS_SECTIONS } from "./config";

export type CapTier = { moq: string; price: number; net: number };
// Full form draft so copy/edit can restore every block exactly.
export type CapFormBlock = {
  id: string;
  sourcing: string;
  origin: string;
  supplierId: string;
  dieSku: string; // selected supplier SKU/die (empty = manual entry)
  duty: string;
  ship: string;
  spec: Record<string, string>;
  priceMode: string;
  tiers: { moq: string; price: string; laser?: string; hotStamp?: string }[];
};
export type CapFormDraft = {
  customer: string;
  year: string;
  quarter: string;
  capName: string;
  blocks: CapFormBlock[];
};
export type CapRecord = {
  id: string;
  code: string;
  customer: string;
  type: string;
  year: string;
  quarter: string;
  volume: string;
  modified: string;
  mode: string;
  supplier: string;
  dieSku?: string; // SKU/die of the primary structure block, if pulled from catalog
  waste: number;
  tiers: CapTier[];
  spec: Record<string, string>;
  draft?: CapFormDraft;
};

const KEY = "kimpack.cap.records";
const EVT = "kimpack:cap-updated";
const EMPTY: CapRecord[] = [];

export function loadCapRecords(): CapRecord[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as CapRecord[];
  } catch {
    return EMPTY;
  }
}

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVT));
}

export function saveCapRecord(rec: CapRecord) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify([rec, ...loadCapRecords()]));
  emit();
}

export function updateCapRecord(rec: CapRecord) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(loadCapRecords().map((r) => (r.id === rec.id ? rec : r))));
  emit();
}

export function getCapRecord(id: string): CapRecord | undefined {
  return loadCapRecords().find((r) => r.id === id);
}

export function deleteCapRecord(id: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(loadCapRecords().filter((r) => r.id !== id)));
  emit();
}

// useSyncExternalStore plumbing — cached snapshot so the ref is stable between reads
let snapRaw: string | null = null;
let snapCache: CapRecord[] = EMPTY;

export function getCapSnapshot(): CapRecord[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY) ?? "[]";
  if (raw !== snapRaw) {
    snapRaw = raw;
    try {
      snapCache = JSON.parse(raw) as CapRecord[];
    } catch {
      snapCache = EMPTY;
    }
  }
  return snapCache;
}

export function getCapServerSnapshot(): CapRecord[] {
  return EMPTY;
}

export function subscribeCap(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

// ── Cap types per store — each type has prices per MOQ (auto-saved) ───────────
export type CapTypeTier = { moq: string; price: string; category?: string; code?: string };
// one supplier price entry per store: supplier + cap type + MOQ prices
export type CapTypeEntry = {
  id: string;
  capType: string;
  supplier?: string;
  sourcing?: string; // CapSourceType: self | domestic | import | client
  duty?: string;
  ship?: string;
  tiers: CapTypeTier[];
};

const CT_KEY = "kimpack.capTypes"; // blob: Record<store, CapTypeEntry[]>
const CT_EVT = "kimpack:capTypes-updated";
const EMPTY_CT: CapTypeEntry[] = [];
let ctRaw: string | null = null;
let ctBlob: Record<string, CapTypeEntry[]> = {};

function readCtBlob(): Record<string, CapTypeEntry[]> {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(CT_KEY) ?? "{}";
  if (raw !== ctRaw) {
    ctRaw = raw;
    try {
      ctBlob = JSON.parse(raw) as Record<string, CapTypeEntry[]>;
    } catch {
      ctBlob = {};
    }
  }
  return ctBlob;
}

export function getCapTypes(store: string): CapTypeEntry[] {
  return readCtBlob()[store] ?? EMPTY_CT;
}
export function getCapTypesServer(): CapTypeEntry[] {
  return EMPTY_CT;
}

const EMPTY_BLOB: Record<string, CapTypeEntry[]> = {};
export function getCapTypesBlobSnapshot(): Record<string, CapTypeEntry[]> {
  return readCtBlob();
}
export function getCapTypesBlobServer(): Record<string, CapTypeEntry[]> {
  return EMPTY_BLOB;
}
export function setCapTypes(store: string, list: CapTypeEntry[]) {
  if (typeof window === "undefined") return;
  const blob = { ...readCtBlob(), [store]: list };
  window.localStorage.setItem(CT_KEY, JSON.stringify(blob));
  window.dispatchEvent(new Event(CT_EVT));
}
export function subscribeCapTypes(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CT_EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CT_EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function newCtId(): string {
  return `ct-${Date.now()}`;
}

export function addCapType(store: string, entry: CapTypeEntry) {
  setCapTypes(store, [...getCapTypes(store), entry]);
}
export function updateCapType(store: string, entry: CapTypeEntry) {
  setCapTypes(store, getCapTypes(store).map((e) => (e.id === entry.id ? entry : e)));
}
export function findCapType(store: string, id: string): CapTypeEntry | undefined {
  return getCapTypes(store).find((e) => e.id === id);
}
export function deleteCapType(store: string, id: string) {
  setCapTypes(store, getCapTypes(store).filter((e) => e.id !== id));
}

export function newCapId(): string {
  return `cap-${Date.now()}`;
}

// ── Module B · Export — carton (box) supplier DB per store (mirror cap types) ─
export type CartonTier = { grade?: string; code?: string; moq: string; price: string };
export type CartonEntry = {
  id: string;
  supplier: string;
  tiers: CartonTier[];
};

const BOX_KEY = "kimpack.cartonSuppliers"; // blob: Record<store, CartonEntry[]>
const BOX_EVT = "kimpack:cartonSuppliers-updated";
const EMPTY_BOX: CartonEntry[] = [];
let boxRaw: string | null = null;
let boxBlob: Record<string, CartonEntry[]> = {};

function readBoxBlob(): Record<string, CartonEntry[]> {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(BOX_KEY) ?? "{}";
  if (raw !== boxRaw) {
    boxRaw = raw;
    try {
      boxBlob = JSON.parse(raw) as Record<string, CartonEntry[]>;
    } catch {
      boxBlob = {};
    }
  }
  return boxBlob;
}

export function getCartonSuppliers(store: string): CartonEntry[] {
  return readBoxBlob()[store] ?? EMPTY_BOX;
}
const EMPTY_BOX_BLOB: Record<string, CartonEntry[]> = {};
export function getCartonBlobSnapshot(): Record<string, CartonEntry[]> {
  return readBoxBlob();
}
export function getCartonBlobServer(): Record<string, CartonEntry[]> {
  return EMPTY_BOX_BLOB;
}
export function setCartonSuppliers(store: string, list: CartonEntry[]) {
  if (typeof window === "undefined") return;
  const blob = { ...readBoxBlob(), [store]: list };
  window.localStorage.setItem(BOX_KEY, JSON.stringify(blob));
  window.dispatchEvent(new Event(BOX_EVT));
}
export function subscribeCartonSuppliers(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(BOX_EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(BOX_EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function addCartonSupplier(store: string, entry: CartonEntry) {
  setCartonSuppliers(store, [...getCartonSuppliers(store), entry]);
}
export function updateCartonSupplier(store: string, entry: CartonEntry) {
  setCartonSuppliers(store, getCartonSuppliers(store).map((e) => (e.id === entry.id ? entry : e)));
}
export function findCartonSupplier(store: string, id: string): CartonEntry | undefined {
  return getCartonSuppliers(store).find((e) => e.id === id);
}
export function deleteCartonSupplier(store: string, id: string) {
  setCartonSuppliers(store, getCartonSuppliers(store).filter((e) => e.id !== id));
}

// ── Module B · Export — saved export cost records (mirror cap records) ────────
// draft = raw form state so the record can be loaded back for editing.
export type ExportDraft = {
  customer: string; year: string; quarter: string; name: string;
  incoterm: string; freightType: "sea" | "air"; port: string; destination: string; currency: string;
  moqTubes: string; tubesPerCarton: string; cartonsPerPallet: string; goodsValue: string; inlandShipping: string;
  cartonSupplierId: string; cartonMoq: string; palletKey: string; shrinkWrap: boolean;
};
export type ExportRecord = {
  id: string;
  name: string;
  customer: string;
  year: string;
  quarter: string;
  incoterm: string; // label, e.g. "CIF"
  freightType: string; // "เรือ" | "อากาศ"
  destination: string;
  modified: string;
  total: number; // ฿ total export cost
  perTube: number; // ฿/หลอด
  draft?: ExportDraft;
};

const EXP_KEY = "kimpack.export.records";
const EXP_EVT = "kimpack:export-updated";
const EMPTY_EXP: ExportRecord[] = [];
let expRaw: string | null = null;
let expCache: ExportRecord[] = EMPTY_EXP;

export function loadExportRecords(): ExportRecord[] {
  if (typeof window === "undefined") return EMPTY_EXP;
  try {
    return JSON.parse(window.localStorage.getItem(EXP_KEY) ?? "[]") as ExportRecord[];
  } catch {
    return EMPTY_EXP;
  }
}
export function saveExportRecord(rec: ExportRecord) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(EXP_KEY, JSON.stringify([rec, ...loadExportRecords()]));
  window.dispatchEvent(new Event(EXP_EVT));
}
export function updateExportRecord(rec: ExportRecord) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(EXP_KEY, JSON.stringify(loadExportRecords().map((r) => (r.id === rec.id ? rec : r))));
  window.dispatchEvent(new Event(EXP_EVT));
}
export function getExportRecord(id: string): ExportRecord | undefined {
  return loadExportRecords().find((r) => r.id === id);
}
export function deleteExportRecord(id: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(EXP_KEY, JSON.stringify(loadExportRecords().filter((r) => r.id !== id)));
  window.dispatchEvent(new Event(EXP_EVT));
}
export function getExportSnapshot(): ExportRecord[] {
  if (typeof window === "undefined") return EMPTY_EXP;
  const raw = window.localStorage.getItem(EXP_KEY) ?? "[]";
  if (raw !== expRaw) {
    expRaw = raw;
    try {
      expCache = JSON.parse(raw) as ExportRecord[];
    } catch {
      expCache = EMPTY_EXP;
    }
  }
  return expCache;
}
export function getExportServerSnapshot(): ExportRecord[] {
  return EMPTY_EXP;
}
export function subscribeExport(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EXP_EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EXP_EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function newExportId(): string {
  return `exp-${Date.now()}`;
}
export function newBoxId(): string {
  return `box-${Date.now()}`;
}

// ── Module D · Investment — saved investment records (mirror export records) ──
export type InvestDraft = {
  customer: string; year: string; quarter: string; name: string; monthlyVolume: string;
  rows: { name: string; amount: string; termMonths: string; ratePct: string }[];
};
export type InvestmentRecord = {
  id: string;
  name: string;
  customer: string;
  year: string;
  quarter: string;
  modified: string;
  itemCount: number;
  totalPrincipal: number; // ฿ total tooling/equipment cost
  totalMonthly: number; // ฿ monthly amortised (sum PMT)
  perUnit: number; // ฿/หลอด
  draft?: InvestDraft;
};

const INV_KEY = "kimpack.investment.records";
const INV_EVT = "kimpack:investment-updated";
const EMPTY_INV: InvestmentRecord[] = [];
let invRaw: string | null = null;
let invCache: InvestmentRecord[] = EMPTY_INV;

export function loadInvestmentRecords(): InvestmentRecord[] {
  if (typeof window === "undefined") return EMPTY_INV;
  try {
    return JSON.parse(window.localStorage.getItem(INV_KEY) ?? "[]") as InvestmentRecord[];
  } catch {
    return EMPTY_INV;
  }
}
export function saveInvestmentRecord(rec: InvestmentRecord) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(INV_KEY, JSON.stringify([rec, ...loadInvestmentRecords()]));
  window.dispatchEvent(new Event(INV_EVT));
}
export function updateInvestmentRecord(rec: InvestmentRecord) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(INV_KEY, JSON.stringify(loadInvestmentRecords().map((r) => (r.id === rec.id ? rec : r))));
  window.dispatchEvent(new Event(INV_EVT));
}
export function getInvestmentRecord(id: string): InvestmentRecord | undefined {
  return loadInvestmentRecords().find((r) => r.id === id);
}
export function deleteInvestmentRecord(id: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(INV_KEY, JSON.stringify(loadInvestmentRecords().filter((r) => r.id !== id)));
  window.dispatchEvent(new Event(INV_EVT));
}
export function getInvestmentSnapshot(): InvestmentRecord[] {
  if (typeof window === "undefined") return EMPTY_INV;
  const raw = window.localStorage.getItem(INV_KEY) ?? "[]";
  if (raw !== invRaw) {
    invRaw = raw;
    try {
      invCache = JSON.parse(raw) as InvestmentRecord[];
    } catch {
      invCache = EMPTY_INV;
    }
  }
  return invCache;
}
export function getInvestmentServerSnapshot(): InvestmentRecord[] {
  return EMPTY_INV;
}
export function subscribeInvestment(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(INV_EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(INV_EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function newInvestId(): string {
  return `inv-${Date.now()}`;
}

// ── Module E · Bidding — tender scenarios, stored separately from the base ────
// BRU-8 — a scenario may never modify the standard price structure. Scenarios
// are separate records linked to a structure by structureId.
export type BidScenario = {
  id: string;
  structureId: string;
  label: string;
  totalPct: number; // ± % applied to the whole price first (BR-E1 total-first flow)
  adj: Record<string, number>; // additional ± % per component on top of totalPct
  createdAt: string;
};

const BID_KEY = "kimpack.bid.scenarios";
const BID_EVT = "kimpack:bid-updated";
const EMPTY_BID: BidScenario[] = [];
let bidRaw: string | null = null;
let bidCache: BidScenario[] = EMPTY_BID;

export function saveBidScenario(rec: BidScenario) {
  if (typeof window === "undefined") return;
  const all = JSON.parse(window.localStorage.getItem(BID_KEY) ?? "[]") as BidScenario[];
  window.localStorage.setItem(BID_KEY, JSON.stringify([...all, rec]));
  window.dispatchEvent(new Event(BID_EVT));
}
export function updateBidScenario(rec: BidScenario) {
  if (typeof window === "undefined") return;
  const all = JSON.parse(window.localStorage.getItem(BID_KEY) ?? "[]") as BidScenario[];
  window.localStorage.setItem(BID_KEY, JSON.stringify(all.map((s) => (s.id === rec.id ? rec : s))));
  window.dispatchEvent(new Event(BID_EVT));
}
export function deleteBidScenario(id: string) {
  if (typeof window === "undefined") return;
  const all = JSON.parse(window.localStorage.getItem(BID_KEY) ?? "[]") as BidScenario[];
  window.localStorage.setItem(BID_KEY, JSON.stringify(all.filter((s) => s.id !== id)));
  window.dispatchEvent(new Event(BID_EVT));
}
export function getBidSnapshot(): BidScenario[] {
  if (typeof window === "undefined") return EMPTY_BID;
  const raw = window.localStorage.getItem(BID_KEY) ?? "[]";
  if (raw !== bidRaw) {
    bidRaw = raw;
    try {
      bidCache = JSON.parse(raw) as BidScenario[];
    } catch {
      bidCache = EMPTY_BID;
    }
  }
  return bidCache;
}
export function getBidServerSnapshot(): BidScenario[] {
  return EMPTY_BID;
}
export function subscribeBid(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(BID_EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(BID_EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function newBidId(): string {
  return `bid-${Date.now()}`;
}

export function timestampNow(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} - ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

// ── Settings pages (ตั้งค่า / ตัวแปร) — per-section row list, seed-merged ───────
// Once a section is edited it materialises the full list (seed + changes); reads
// fall back to the code seed until then. These rows also drive form dropdowns
// (laminate → LAMINATE_WEB, diameter → DIAMETERS, moq → MOQ), so editing a
// setting is reflected in the structure forms.
const SET_KEY = "kimpack.settings"; // blob: Record<section, Row[]>
const SET_EVT = "kimpack:settings-updated";
let setRaw: string | null = null;
let setBlob: Record<string, Row[]> = {};
const EMPTY_SET_BLOB: Record<string, Row[]> = {};

function readSetBlob(): Record<string, Row[]> {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(SET_KEY) ?? "{}";
  if (raw !== setRaw) {
    setRaw = raw;
    try {
      setBlob = JSON.parse(raw) as Record<string, Row[]>;
    } catch {
      setBlob = {};
    }
  }
  return setBlob;
}

export function getSettingsBlobSnapshot(): Record<string, Row[]> {
  return readSetBlob();
}
export function getSettingsBlobServer(): Record<string, Row[]> {
  return EMPTY_SET_BLOB;
}
export function subscribeSettings(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SET_EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(SET_EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

// Effective rows for a section (stored materialised list, or the code seed).
export function getSettingRows(section: string): Row[] {
  const blob = readSetBlob();
  return blob[section] ?? settingsSeed(section);
}
export function setSettingRows(section: string, rows: Row[]) {
  if (typeof window === "undefined") return;
  const blob = { ...readSetBlob(), [section]: rows };
  window.localStorage.setItem(SET_KEY, JSON.stringify(blob));
  window.dispatchEvent(new Event(SET_EVT));
}
export function addSettingRow(section: string, row: Row) {
  setSettingRows(section, [...getSettingRows(section), row]);
}
export function updateSettingRow(section: string, index: number, row: Row) {
  setSettingRows(section, getSettingRows(section).map((r, i) => (i === index ? row : r)));
}
export function deleteSettingRow(section: string, index: number) {
  setSettingRows(section, getSettingRows(section).filter((_, i) => i !== index));
}

// Active option names for a section (used to populate form dropdowns).
export function settingNames(rows: Row[]): string[] {
  return rows
    .filter((r) => String(r.status ?? "เปิดใช้งาน") !== "ปิดใช้งาน")
    .map((r) => String(r.name))
    .filter(Boolean);
}

// ── Variable options (item 5) — a "ตัวเลือก" variable row carries a sub-table of
// options, stored JSON-encoded on row.options (Row cells are string|number, so
// an array can't live there directly). units is derived from the option count.
export type VarOption = { name: string; value?: string; status: string };

export function parseVarOptions(row: Row | undefined): VarOption[] {
  const raw = row?.options;
  if (typeof raw !== "string" || !raw) return [];
  try {
    const arr = JSON.parse(raw) as VarOption[];
    return Array.isArray(arr) ? arr.filter((o) => o && typeof o.name === "string") : [];
  } catch {
    return [];
  }
}
export function encodeVarOptions(opts: VarOption[]): string {
  return JSON.stringify(opts);
}

// Full option objects of a named variable within a section (active only).
export function getVarOptions(section: string, name: string): VarOption[] {
  const row = getSettingRows(section).find((r) => String(r.name) === name);
  return parseVarOptions(row).filter((o) => String(o.status ?? "เปิดใช้งาน") !== "ปิดใช้งาน");
}
// Active option names of a variable — drop-in for form dropdowns (items 12–14).
// Searches the given section, or every settings section when omitted.
export function getOptions(name: string, section?: string): string[] {
  const sections = section ? [section] : SETTINGS_SECTIONS;
  for (const s of sections) {
    const opts = getVarOptions(s, name);
    if (opts.length) return opts.map((o) => o.name).filter(Boolean);
  }
  return [];
}

// ── Structure records (printing/web/tube + add-on/waste) — item 1 ─────────────
// Persist form saves so list → refresh → edit/delete works. One slot per list
// tab; each record carries its display row + a full form draft (edit/copy).
export type StructRecord = {
  id: string;
  row: Row; // what the list renders (customer/year/quarter/name/…)
  draft: unknown; // full form state (null for seed rows)
};

const STRUCT_KEY = "kimpack.struct.v1"; // blob: Record<slot, StructRecord[]>
const STRUCT_EVT = "kimpack:struct-updated";
const STRUCT_SLOTS_ALL = ["printing", "printing-addon", "printing-waste", "web", "tube", "tube-addon"];
const EMPTY_STRUCT_BLOB: Record<string, StructRecord[]> = {};
let structRaw: string | null = null;
let structBlob: Record<string, StructRecord[]> = {};

function seedStructBlob(): string {
  const blob: Record<string, StructRecord[]> = {};
  for (const slot of STRUCT_SLOTS_ALL) {
    blob[slot] = structSeed(slot).map((row, i) => ({ id: `${slot}-seed-${i}`, row: { ...row }, draft: null }));
  }
  return JSON.stringify(blob);
}
function readStructBlob(): Record<string, StructRecord[]> {
  if (typeof window === "undefined") return {};
  let raw = window.localStorage.getItem(STRUCT_KEY);
  if (raw == null) { raw = seedStructBlob(); window.localStorage.setItem(STRUCT_KEY, raw); }
  if (raw !== structRaw) {
    structRaw = raw;
    try { structBlob = JSON.parse(raw) as Record<string, StructRecord[]>; } catch { structBlob = {}; }
  }
  return structBlob;
}

export function getStructBlobSnapshot(): Record<string, StructRecord[]> { return readStructBlob(); }
export function getStructBlobServer(): Record<string, StructRecord[]> { return EMPTY_STRUCT_BLOB; }
export function subscribeStruct(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(STRUCT_EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(STRUCT_EVT, cb); window.removeEventListener("storage", cb); };
}

export function getStructRecords(slot: string): StructRecord[] { return readStructBlob()[slot] ?? []; }
function writeStructSlot(slot: string, list: StructRecord[]) {
  if (typeof window === "undefined") return;
  const blob = { ...readStructBlob(), [slot]: list };
  window.localStorage.setItem(STRUCT_KEY, JSON.stringify(blob));
  window.dispatchEvent(new Event(STRUCT_EVT));
}
export function saveStructRecord(slot: string, rec: StructRecord) { writeStructSlot(slot, [rec, ...getStructRecords(slot)]); }
export function updateStructRecord(slot: string, rec: StructRecord) { writeStructSlot(slot, getStructRecords(slot).map((r) => (r.id === rec.id ? rec : r))); }
export function deleteStructRecord(slot: string, id: string) { writeStructSlot(slot, getStructRecords(slot).filter((r) => r.id !== id)); }
export function getStructRecord(slot: string, id: string): StructRecord | undefined { return getStructRecords(slot).find((r) => r.id === id); }
export function newStructId(slot: string): string { return `${slot}-${Date.now()}-${Math.floor(Math.random() * 1e4)}`; }

// Selector for item 2 (price assembly) — records matching a customer×year×quarter.
const qDigit = (q: unknown) => (String(q ?? "").match(/(\d)/) || [])[1] ?? "";
export function findStructRecords(slot: string, ctx: { customer?: string; year?: string; quarter?: string }): StructRecord[] {
  return getStructRecords(slot).filter((r) => {
    const row = r.row;
    return (!ctx.customer || String(row.customer) === ctx.customer)
      && (!ctx.year || String(row.year) === String(ctx.year))
      && (!ctx.quarter || qDigit(row.quarter) === qDigit(ctx.quarter));
  });
}

// ── Total-price assembly from real saved records (item 2) ────────────────────
// Pulls printing/web/tube/cap records for a customer×year×quarter and computes
// the 4 net components per MOQ tier (SKILL.md "Total-price assembly"). Returns
// null when there is no real data for that context → caller falls back to seed.
type PrintTier = { moq?: string; costPerSqm?: string };
type WebSpec = { diameter?: string; tubeLength?: string; webCost?: string };
type TubeRow = { shoulderCost?: string; wasteComponent?: string; wasteForming?: string; expense?: string };
type AddonMap = { addons?: Record<string, { on?: boolean; price?: string }> };

const num = (v: unknown) => parseFloat(String(v ?? "")) || 0;
function moqNum(s: unknown): number {
  const raw = String(s ?? "").toLowerCase().replace(/,/g, "").trim();
  const n = parseFloat(raw);
  if (isNaN(n)) return 0;
  return /k$/.test(raw) ? n * 1000 : n;
}
// value from the tier matching `target` (exact, else largest ≤, else smallest)
function tierValue<T extends { moq?: string }>(tiers: T[] | undefined, target: number, val: (t: T) => number): number {
  if (!tiers || !tiers.length) return 0;
  const withN = tiers.map((t) => ({ t, n: moqNum(t.moq) }));
  let best = withN.find((x) => x.n === target);
  if (!best) {
    const le = withN.filter((x) => x.n <= target).sort((a, b) => b.n - a.n);
    best = le[0] ?? withN.slice().sort((a, b) => a.n - b.n)[0];
  }
  return best ? val(best.t) : 0;
}
function addonSum(draft: AddonMap | undefined): number {
  if (!draft?.addons) return 0;
  return Object.values(draft.addons).reduce((s, a) => s + (a?.on ? num(a.price) : 0), 0);
}
function widthOf(diaName: unknown): number {
  const r = getSettingRows("diameter").find((x) => String(x.name) === String(diaName));
  return r ? num(r.width) : 0;
}

// Per-customer MOQ tier set (item 10) — active rows of the moq settings section
// for this customer, falling back to the default PRICE_MOQ_TIERS when none.
export function getCustomerMoqTiers(customer: string): string[] {
  const tiers = getSettingRows("moq")
    .filter((r) => String(r.customer) === customer && String(r.status ?? "เปิดใช้งาน") !== "ปิดใช้งาน")
    .map((r) => String(r.name))
    .filter(Boolean);
  return tiers.length ? tiers : [...PRICE_MOQ_TIERS];
}

// ── Price detail note + attachment (item 16) — persisted per price structure
// (customer×ปี×ไตรมาส). File is stored as a data URL so it survives reloads.
export type PriceMeta = { note: string; fileName: string; fileData: string };
const PRICE_META_KEY = "kimpack.price.meta"; // blob: Record<key, PriceMeta>
const EMPTY_PRICE_META: PriceMeta = { note: "", fileName: "", fileData: "" };

export function priceMetaKey(customer: string, year: string, quarter: string): string {
  return `${customer}__${year}__${quarter}`;
}
function readPriceMetaBlob(): Record<string, PriceMeta> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(PRICE_META_KEY) ?? "{}") as Record<string, PriceMeta>;
  } catch {
    return {};
  }
}
export function getPriceMeta(key: string): PriceMeta {
  return readPriceMetaBlob()[key] ?? EMPTY_PRICE_META;
}
export function setPriceMeta(key: string, meta: PriceMeta): void {
  if (typeof window === "undefined") return;
  const blob = { ...readPriceMetaBlob(), [key]: meta };
  window.localStorage.setItem(PRICE_META_KEY, JSON.stringify(blob));
}

// Scalar ค่า of a ตัวแปรโครงสร้างราคารวม variable (item 9), e.g. ICIS Index.
export function getPriceVarValue(name: string): number {
  const row = getSettingRows("total-price-parameters").find((r) => String(r.name) === name);
  return row ? Number(row.value) || 0 : 0;
}

// Investment ฿/หลอด (PMT-amortised) for a customer×ปี×ไตรมาส — summed across
// matching investment records, 0 when none (item 4).
export function getInvestmentPerUnit(customer: string, year: string, quarter: string): number {
  return loadInvestmentRecords()
    .filter((r) => r.customer === customer && String(r.year) === String(year) && qDigit(r.quarter) === qDigit(quarter))
    .reduce((s, r) => s + (Number(r.perUnit) || 0), 0);
}

export function buildQuarterCost(customer: string, year: string, quarter: string): QuarterCost | null {
  const ctx = { customer, year, quarter };
  const pr = findStructRecords("printing", ctx)[0]?.draft as { blocks?: { tiers?: PrintTier[] }[] } | undefined;
  const pa = findStructRecords("printing-addon", ctx)[0]?.draft as AddonMap | undefined;
  const pw = findStructRecords("printing-waste", { year, quarter })[0]?.draft as { waste?: string } | undefined;
  const wr = findStructRecords("web", ctx)[0]?.draft as { laminates?: { specs?: WebSpec[] }[] } | undefined;
  const tr = findStructRecords("tube", ctx)[0]?.draft as { panels?: { rows?: TubeRow[] }[] } | undefined;
  const ta = findStructRecords("tube-addon", ctx)[0]?.draft as AddonMap | undefined;
  const caps = loadCapRecords().filter((r) => String(r.customer) === customer && String(r.year) === String(year) && qDigit(r.quarter) === qDigit(quarter));
  if (!pr && !wr && !tr && !caps.length) return null; // nothing real saved yet

  // Web: ฿/หลอด + tubes/sqm from the first laminate spec (item 1 computation).
  let webPerTube = 0, tubesPerSqm = 0;
  const spec = wr?.laminates?.[0]?.specs?.[0];
  if (spec) {
    const w = widthOf(spec.diameter), l = num(spec.tubeLength);
    tubesPerSqm = w > 0 && l > 0 ? 1e6 / (w * l) : 0;
    const perSqm = num(spec.webCost);
    webPerTube = tubesPerSqm > 0 ? perSqm / tubesPerSqm : 0;
  }
  // Printing add-ons (Silkscreen/Hot Stamp/…) + set-up waste %.
  const pAddon = addonSum(pa);
  const setupWaste = pw ? num(pw.waste) : 0;
  // Tube: sum of Shoulder + waste(s) + Expense + tube add-ons (ค่าสี/Top Seal/…), flat per MOQ.
  const tRow = tr?.panels?.[0]?.rows?.[0];
  const tubeBase = tRow ? num(tRow.shoulderCost) + num(tRow.wasteComponent) + num(tRow.wasteForming) + num(tRow.expense) : 0;
  const tubeNet = tubeBase + addonSum(ta);
  const capTiers = caps[0]?.tiers;
  const invPerUnit = getInvestmentPerUnit(customer, year, quarter); // item 4

  const moqTiers = getCustomerMoqTiers(customer); // item 10 — per-customer MOQ set
  const printBlockTiers = pr?.blocks?.[0]?.tiers;
  const printing: number[] = [], web: number[] = [], tube: number[] = [], cap: number[] = [];
  for (const m of moqTiers) {
    const target = moqNum(m);
    const perSqm = tierValue(printBlockTiers, target, (t) => num(t.costPerSqm));
    const printPerTube = tubesPerSqm > 0 ? perSqm / tubesPerSqm : perSqm;
    printing.push((printPerTube + pAddon) * (1 + setupWaste / 100));
    web.push(webPerTube);
    tube.push(tubeNet);
    // ค่าฝาสุทธิ = (ราคาฝา + Laser + Hot Stamp) × (1+waste) [in tier.net] + Investment ฿/หลอด (item 4).
    cap.push((tierValue(capTiers, target, (t) => Number(t.net) || 0)) + invPerUnit);
  }
  return {
    id: `real-${customer}-${year}-${quarter}`,
    customer, year, quarter,
    webIcisPct: getPriceVarValue("ICIS Index"), // item 9 — from total-price master data
    components: { printing, web, tube, cap },
    marginPct: [18, 15, 12, 12],
    wastePct: [6, 5, 4, 4],
    moqTiers, // item 10
  };
}
