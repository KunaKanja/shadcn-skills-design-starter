"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Lock, Plus, RotateCcw, Sparkles, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { capSuppliers, capCustomers, baht, settingsSeed, type CapSupplier, type CapDie } from "./config";
import {
  saveCapRecord,
  updateCapRecord,
  getCapRecord,
  newCapId,
  timestampNow,
  getSettingsBlobSnapshot,
  getSettingsBlobServer,
  subscribeSettings,
  parseVarOptions,
  type CapRecord,
} from "./store";

// SPEC_FIELDS key → ตัวแปรฝา master-data variable name (item 8).
const SPEC_VAR_NAME: Record<string, string> = {
  capType: "ประเภทฝา",
  shape: "รูปทรง",
  color: "สี",
  colorDosage: "% ปริมาณสี",
  surface: "พื้นผิว",
  material: "วัสดุ",
  orifice: "ขนาด orifice",
};

type Sourcing = "self" | "kim" | "client";
const MODE_LABEL: Record<Sourcing, string> = {
  self: "ฝาจาก Kim Pai ผลิตเอง",
  kim: "ฝาจากซัพพลายเออร์ Kim Pai",
  client: "ฝาจากลูกค้าเลือก supplier",
};

const SPEC_FIELDS: { key: string; label: string; type: "select" | "input"; options?: string[] }[] = [
  { key: "capType", label: "ประเภทฝา", type: "select", options: ["Flip-top", "Screw", "Small screw cap", "Disc-top", "Nozzle"] },
  { key: "diameter", label: "Diameter", type: "select", options: ["13", "15", "19", "22", "28", "35"] },
  { key: "code", label: "รหัสฝา", type: "input" },
  { key: "shape", label: "รูปทรง", type: "select", options: ["กลม", "วงรี", "เหลี่ยม"] },
  { key: "color", label: "สีฝา", type: "select", options: ["ขาว", "ดำ", "ใส", "ไม้", "ตามสั่ง"] },
  { key: "colorDosage", label: "% Color dosage", type: "select", options: ["2%", "3%", "4.5%", "5%"] },
  { key: "surface", label: "พื้นผิวฝา", type: "select", options: ["Gloss", "Matte", "Soft touch"] },
  { key: "material", label: "วัสดุ", type: "select", options: ["PP", "HDPE", "BioPP", "PCR"] },
  { key: "orifice", label: "ขนาด Orifice (Optional)", type: "select", options: ["1.5", "2.0", "2.5"] },
  { key: "feature", label: "ลักษณะฝา", type: "select", options: ["Hot stamp", "Cold stamp", "ไม่มี"] },
  { key: "waste", label: "waste % (รวม margin)", type: "input" },
];

// Per-MOQ cap price plus optional add-on costs (Laser / Hot Stamp) folded into net.
type Tier = { moq: string; price: string; laser?: string; hotStamp?: string };
type Block = {
  id: string;
  sourcing: Sourcing;
  origin: "domestic" | "import";
  supplierId: string;
  dieSku: string; // selected supplier SKU/die (empty = manual entry)
  duty: string;
  ship: string;
  spec: Record<string, string>;
  priceMode: "multi" | "single";
  tiers: Tier[];
};

let blockSeq = 0;
function makeBlock(): Block {
  blockSeq += 1;
  return {
    id: `b${blockSeq}`,
    sourcing: "self",
    origin: "domestic",
    supplierId: "",
    dieSku: "",
    duty: "",
    ship: "",
    spec: {},
    priceMode: "multi",
    tiers: [{ moq: "", price: "" }],
  };
}

// Reconstruct the primary structure block from a saved record (for editing).
function blockFromRecord(rec: CapRecord): Block {
  blockSeq += 1;
  const sourcing: Sourcing = rec.mode.includes("ผลิตเอง") ? "self" : rec.mode.includes("ลูกค้า") ? "client" : "kim";
  const origin: "domestic" | "import" = rec.mode.includes("นำเข้า") ? "import" : "domestic";
  const supplier = capSuppliers.find((s) => s.name === rec.supplier);
  return {
    id: `b${blockSeq}`,
    sourcing,
    origin,
    supplierId: supplier?.id ?? "",
    dieSku: rec.dieSku ?? "",
    duty: supplier?.dutyPct != null ? String(supplier.dutyPct) : "",
    ship: supplier?.shipPerUnit != null ? String(supplier.shipPerUnit) : "",
    spec: { ...rec.spec },
    priceMode: rec.tiers.length > 1 ? "multi" : "single",
    tiers: rec.tiers.length ? rec.tiers.map((t) => ({ moq: t.moq, price: String(t.price) })) : [{ moq: "", price: "" }],
  };
}

function isImport(b: Block) {
  return b.sourcing !== "self" && b.origin === "import";
}
// ราคาฝาสุทธิ = (ราคาฝา landed + Laser Cap + Hot Stamp Cap) × (1 + waste%)
function netOf(b: Block, t: Tier) {
  const p = parseFloat(t.price) || 0;
  const landed = isImport(b) ? p * (1 + (parseFloat(b.duty) || 0) / 100) + (parseFloat(b.ship) || 0) : p;
  const addons = (parseFloat(t.laser ?? "") || 0) + (parseFloat(t.hotStamp ?? "") || 0);
  return (landed + addons) * (1 + (parseFloat(b.spec.waste) || 0) / 100);
}
function supplierOptions(b: Block, customer: string) {
  if (b.sourcing === "self") return [];
  if (b.sourcing === "kim") return capSuppliers.filter((s) => s.type === (b.origin === "import" ? "import" : "domestic"));
  return capSuppliers.filter((s) => s.type === "client" && (s.customer === "*" || s.customer === customer));
}
function supplierName(b: Block) {
  if (b.sourcing === "self") return "ผลิตเอง (Kim Pai)";
  return capSuppliers.find((s) => s.id === b.supplierId)?.name ?? "-";
}

// The supplier whose die catalog applies to this block. For "ผลิตเอง" that is the
// implicit self supplier; otherwise it's whichever supplier is selected.
function resolveSupplier(b: Block): CapSupplier | undefined {
  if (b.sourcing === "self") return capSuppliers.find((s) => s.type === "self");
  return capSuppliers.find((s) => s.id === b.supplierId);
}
function dieOptions(b: Block): CapDie[] {
  return resolveSupplier(b)?.dies ?? [];
}
// Build the block patch that pulls a die's stored spec + price ladder into the form.
function patchFromDie(b: Block, die: CapDie): Partial<Block> {
  return {
    dieSku: die.sku,
    spec: { ...b.spec, ...die.spec, code: b.spec.code || die.sku },
    priceMode: die.tiers.length > 1 ? "multi" : "single",
    tiers: die.tiers.length
      ? die.tiers.map((t) => ({ moq: t.moq, price: String(t.price) }))
      : [{ moq: "", price: "" }],
  };
}

function Field({ label, type, options, value, onChange, optional }: {
  label: string; type: "select" | "input"; options?: string[]; value: string; onChange: (v: string) => void; optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">
        {label}
        {!optional && <span className="text-destructive"> *</span>}
      </Label>
      {type === "select" ? (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger>
            <SelectValue placeholder="เลือก" />
          </SelectTrigger>
          <SelectContent>
            {(options ?? []).map((o) => (
              <SelectItem key={o} value={o}>{o}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input placeholder="ระบุ" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function CapBlock({ block, index, canRemove, customer, specOptionsFor, onPatch, onRemove }: {
  block: Block; index: number; canRemove: boolean; customer: string;
  specOptionsFor: (key: string, fallback?: string[]) => string[] | undefined;
  onPatch: (patch: Partial<Block>) => void; onRemove: () => void;
}) {
  const imp = isImport(block);
  const dies = dieOptions(block);
  const activeDie = dies.find((d) => d.sku === block.dieSku);
  const patchSpec = (k: string, v: string) => onPatch({ spec: { ...block.spec, [k]: v }, dieSku: "" });
  const patchTier = (i: number, p: Partial<Tier>) => onPatch({ tiers: block.tiers.map((t, idx) => (idx === i ? { ...t, ...p } : t)), dieSku: "" });

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-medium">โครงสร้างฝา #{index + 1}</h2>
        {canRemove && (
          <Button variant="ghost" size="sm" onClick={onRemove}>
            <Trash2 className="size-4" />
            ลบ
          </Button>
        )}
      </div>

      {/* sourcing radios */}
      <RadioGroup
        value={block.sourcing}
        onValueChange={(v) => onPatch({ sourcing: v as Sourcing, supplierId: "", dieSku: "" })}
        className="flex flex-wrap gap-x-8 gap-y-2"
      >
        {(["self", "kim", "client"] as Sourcing[]).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <RadioGroupItem value={s} id={`src-${s}-${block.id}`} />
            <Label htmlFor={`src-${s}-${block.id}`} className="cursor-pointer font-normal">{MODE_LABEL[s]}</Label>
          </div>
        ))}
      </RadioGroup>

      {/* origin sub-radio + supplier (when not self) */}
      {block.sourcing !== "self" && (
        <div className="mt-4 flex flex-col gap-4">
          <RadioGroup
            value={block.origin}
            onValueChange={(v) => onPatch({ origin: v as Block["origin"], supplierId: "", dieSku: "" })}
            className="flex flex-wrap gap-x-8 gap-y-2"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="domestic" id={`org-d-${block.id}`} />
              <Label htmlFor={`org-d-${block.id}`} className="cursor-pointer font-normal">ซัพพลายเออร์ในประเทศ</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="import" id={`org-i-${block.id}`} />
              <Label htmlFor={`org-i-${block.id}`} className="cursor-pointer font-normal">ซัพพลายเออร์ต่างประเทศ</Label>
            </div>
          </RadioGroup>
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">ซัพพลายเออร์<span className="text-destructive"> *</span></Label>
              <Select
                value={block.supplierId}
                onValueChange={(v) => {
                  const sup = capSuppliers.find((s) => s.id === v);
                  onPatch({ supplierId: v, dieSku: "", duty: sup?.dutyPct != null ? String(sup.dutyPct) : block.duty, ship: sup?.shipPerUnit != null ? String(sup.shipPerUnit) : block.ship });
                }}
              >
                <SelectTrigger><SelectValue placeholder="เลือก" /></SelectTrigger>
                <SelectContent>
                  {supplierOptions(block, customer).map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {imp && (
              <>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">อากรขาเข้า %</Label>
                  <Input type="number" inputMode="decimal" value={block.duty} placeholder="0" onChange={(e) => onPatch({ duty: e.target.value })} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">ค่าขนส่ง (฿/หลอด)</Label>
                  <Input type="number" inputMode="decimal" value={block.ship} placeholder="0.00" onChange={(e) => onPatch({ ship: e.target.value })} />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* die / SKU picker — pull existing spec + prices instead of retyping */}
      {dies.length > 0 && (
        <div className="mt-5 rounded-lg border border-dashed bg-muted/40 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="flex flex-1 flex-col gap-1.5">
              <Label className="flex items-center gap-1.5 text-sm">
                <Sparkles className="size-4" aria-hidden />
                เลือกรหัส SKU / die ที่มีอยู่
              </Label>
              <Select
                value={block.dieSku || "__manual__"}
                onValueChange={(v) => {
                  if (v === "__manual__") return onPatch({ dieSku: "" });
                  const die = dies.find((d) => d.sku === v);
                  if (die) onPatch(patchFromDie(block, die));
                }}
              >
                <SelectTrigger><SelectValue placeholder="เลือก die เพื่อดึงค่าอัตโนมัติ" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__manual__">— กรอกเอง (ไม่ใช้ die) —</SelectItem>
                  {dies.map((d) => (
                    <SelectItem key={d.sku} value={d.sku}>
                      {d.sku}
                      {d.dieNo ? ` · die ${d.dieNo}` : ""} — {d.spec.capType} Ø{d.spec.diameter}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {block.dieSku && (
              <Button variant="ghost" size="sm" className="md:mb-0.5" onClick={() => onPatch({ dieSku: "" })}>
                <RotateCcw className="size-4" />
                ล้าง die
              </Button>
            )}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {activeDie
              ? `ดึงสเปกและราคาจาก ${activeDie.sku} มาเติมแล้ว — แก้ไขด้านล่างได้ตามต้องการ`
              : "เลือก die เพื่อเติมสเปกและราคา MOQ อัตโนมัติ แทนการกรอกใหม่ทั้งหมด"}
          </p>
        </div>
      )}

      {/* spec */}
      <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
        {SPEC_FIELDS.map((f) => (
          <Field
            key={f.key}
            label={f.label}
            type={f.type}
            options={specOptionsFor(f.key, f.options)}
            optional={f.label.includes("Optional")}
            value={block.spec[f.key] ?? ""}
            onChange={(v) => patchSpec(f.key, v)}
          />
        ))}
      </div>

      {/* pricing */}
      <div className="mt-6">
        <RadioGroup
          value={block.priceMode}
          onValueChange={(v) => onPatch({ priceMode: v as Block["priceMode"], tiers: v === "single" ? [block.tiers[0] ?? { moq: "", price: "" }] : block.tiers })}
          className="mb-3 flex flex-wrap gap-x-8 gap-y-2"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="multi" id={`pm-m-${block.id}`} />
            <Label htmlFor={`pm-m-${block.id}`} className="cursor-pointer font-normal">กำหนดราคาหลาย MOQ</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="single" id={`pm-s-${block.id}`} />
            <Label htmlFor={`pm-s-${block.id}`} className="cursor-pointer font-normal">กำหนดราคา MOQ เดียว</Label>
          </div>
        </RadioGroup>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">MOQ</TableHead>
                <TableHead className="w-[130px]">ค่าฝา (฿)</TableHead>
                <TableHead className="w-[130px]">Laser Cap (฿)</TableHead>
                <TableHead className="w-[140px]">Hot Stamp Cap (฿)</TableHead>
                <TableHead className="text-right">ราคาฝาสุทธิ (฿)</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.tiers.map((t, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Input className="h-8 w-36" placeholder="เช่น 10,000" value={t.moq} onChange={(e) => patchTier(i, { moq: e.target.value })} />
                  </TableCell>
                  <TableCell>
                    <Input className="h-8 w-24" inputMode="decimal" placeholder="0.00" value={t.price} onChange={(e) => patchTier(i, { price: e.target.value })} />
                  </TableCell>
                  <TableCell>
                    <Input className="h-8 w-24" inputMode="decimal" placeholder="0.00" value={t.laser ?? ""} onChange={(e) => patchTier(i, { laser: e.target.value })} />
                  </TableCell>
                  <TableCell>
                    <Input className="h-8 w-24" inputMode="decimal" placeholder="0.00" value={t.hotStamp ?? ""} onChange={(e) => patchTier(i, { hotStamp: e.target.value })} />
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums" style={{ color: "var(--kim-done)" }}>
                    {baht(netOf(block, t))}
                  </TableCell>
                  <TableCell className="text-right">
                    {block.priceMode === "multi" && block.tiers.length > 1 && (
                      <Button variant="ghost" size="icon" aria-label={`ลบ MOQ ${i + 1}`} onClick={() => onPatch({ tiers: block.tiers.filter((_, idx) => idx !== i) })}>
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {block.priceMode === "multi" && (
          <Button variant="outline" size="sm" className="mt-3" onClick={() => onPatch({ tiers: [...block.tiers, { moq: "", price: "" }] })}>
            <Plus className="size-4" />
            เพิ่ม MOQ
          </Button>
        )}
      </div>
    </div>
  );
}

function LockedField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}</Label>
      <div className="flex h-9 items-center justify-between rounded-md border bg-muted px-3 text-sm text-muted-foreground">
        {value || "-"}
        <Lock className="size-3.5" aria-hidden />
      </div>
    </div>
  );
}

export function KimpackCapForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const editId = sp.get("edit") ?? undefined;
  const copyId = sp.get("copy") ?? undefined;
  const srcId = editId ?? copyId;
  const editRec = srcId ? getCapRecord(srcId) : undefined;
  const ctx = { customer: sp.get("customer") ?? undefined, year: sp.get("year") ?? undefined, quarter: sp.get("quarter") ?? undefined };
  const hasCtx = !srcId && !!(ctx.customer || ctx.year || ctx.quarter);

  const [customer, setCustomer] = useState(editRec?.customer ?? ctx.customer ?? "");
  const [year, setYear] = useState(editRec?.year ?? ctx.year ?? "");
  const [quarter, setQuarter] = useState(editRec?.quarter ?? ctx.quarter ?? "");
  const [capName, setCapName] = useState(editRec?.draft?.capName ?? (editRec && editRec.type !== "-" ? editRec.type : ""));
  const [blocks, setBlocks] = useState<Block[]>(
    editRec?.draft?.blocks?.length
      ? (editRec.draft.blocks as Block[]) // full-fidelity restore
      : editRec
        ? [blockFromRecord(editRec)] // legacy record without a draft
        : [makeBlock()],
  );
  const [saved, setSaved] = useState(false);

  // Spec dropdowns pull option lists from ตัวแปรฝา master data (item 8), falling
  // back to the built-in SPEC_FIELDS options when a variable has no active option.
  const blob = useSyncExternalStore(subscribeSettings, getSettingsBlobSnapshot, getSettingsBlobServer);
  const capVars = useMemo(() => blob["cap-parameters"] ?? settingsSeed("cap-parameters"), [blob]);
  const specOptionsFor = useMemo(() => (key: string, fallback?: string[]) => {
    const varName = SPEC_VAR_NAME[key];
    if (!varName) return fallback;
    const row = capVars.find((r) => String(r.name) === varName);
    const opts = parseVarOptions(row)
      .filter((o) => String(o.status ?? "เปิดใช้งาน") !== "ปิดใช้งาน")
      .map((o) => o.name)
      .filter(Boolean);
    return opts.length ? opts : fallback;
  }, [capVars]);

  const effCustomer = hasCtx ? (ctx.customer ?? "") : customer;

  const patchBlock = (i: number, patch: Partial<Block>) => setBlocks((arr) => arr.map((b, idx) => (idx === i ? { ...b, ...patch } : b)));

  function save() {
    const b = blocks[0];
    const effYear = (hasCtx ? ctx.year : year) || "-";
    const effQuarter = (hasCtx ? ctx.quarter : quarter) || "-";
    const rec: CapRecord = {
      id: editId ?? newCapId(),
      code: b.spec.code || capName || "-",
      customer: effCustomer || "-",
      type: capName || "-",
      year: effYear,
      quarter: effQuarter,
      volume: blocks.length > 1 ? `${blocks.length} โครงสร้าง` : "-",
      modified: timestampNow(),
      mode: MODE_LABEL[b.sourcing] + (b.sourcing !== "self" ? ` · ${b.origin === "import" ? "นำเข้า" : "ในประเทศ"}` : ""),
      supplier: supplierName(b),
      dieSku: b.dieSku || undefined,
      waste: parseFloat(b.spec.waste) || 0,
      tiers: b.tiers.map((t) => ({ moq: t.moq || "-", price: parseFloat(t.price) || 0, net: Number(netOf(b, t).toFixed(2)) })),
      spec: b.spec,
      // full draft — copy/edit restores every block exactly
      draft: {
        customer: effCustomer,
        year: effYear === "-" ? "" : effYear,
        quarter: effQuarter === "-" ? "" : effQuarter,
        capName,
        blocks,
      },
    };
    if (editId) updateCapRecord(rec);
    else saveCapRecord(rec);
    setSaved(true);
    router.push("/kimpack/cap");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/cap"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{editId ? "แก้ไขโครงสร้างฝา" : copyId ? "คัดลอกโครงสร้างฝา" : "ตั้งโครงสร้างฝา"}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/cap">ยกเลิก</Link></Button>
          <Button onClick={save} disabled={saved}>{saved ? "บันทึกแล้ว…" : "บันทึก"}</Button>
        </div>
      </div>

      {/* context */}
      <div className="rounded-xl border bg-card p-6">
        {hasCtx && (
          <h2 className="mb-4 flex items-center gap-2 text-sm font-medium">
            <Lock className="size-4" aria-hidden />
            ข้อมูลอ้างอิง (ล็อกจากหน้าภาพรวมสถานะ)
          </h2>
        )}
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          {hasCtx ? (
            <>
              <LockedField label="ชื่อลูกค้า" value={ctx.customer} />
              <LockedField label="ปี" value={ctx.year} />
              <LockedField label="Quarter" value={ctx.quarter} />
            </>
          ) : (
            <>
              <Field label="ชื่อลูกค้า" type="select" options={capCustomers} value={customer} onChange={setCustomer} optional />
              <Field label="ปี" type="select" options={["2025", "2026", "2027"]} value={year} onChange={setYear} />
              <Field label="Quarter" type="select" options={["Quarter 1", "Quarter 2", "Quarter 3", "Quarter 4"]} value={quarter} onChange={setQuarter} />
            </>
          )}
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ชื่อฝา</Label>
            <Input placeholder="เช่น ฝาสำหรับ Colgate" value={capName} onChange={(e) => setCapName(e.target.value)} />
          </div>
        </div>
      </div>

      {/* cap structure blocks */}
      {blocks.map((b, i) => (
        <CapBlock
          key={b.id}
          block={b}
          index={i}
          canRemove={blocks.length > 1}
          customer={effCustomer}
          specOptionsFor={specOptionsFor}
          onPatch={(patch) => patchBlock(i, patch)}
          onRemove={() => setBlocks((arr) => arr.filter((_, idx) => idx !== i))}
        />
      ))}

      <Button variant="outline" className="self-start" onClick={() => setBlocks((arr) => [...arr, makeBlock()])}>
        <Plus className="size-4" />
        เพิ่มโครงสร้างฝา
      </Button>
    </div>
  );
}
