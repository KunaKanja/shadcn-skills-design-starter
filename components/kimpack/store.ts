// Lightweight client-side persistence for the prototype (localStorage).
// Real backend lands in the dev phase; this makes the save → list loop work.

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
  tiers: { moq: string; price: string }[];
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
