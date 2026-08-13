"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Lock, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  getStructRecord,
  saveStructRecord,
  updateStructRecord,
  newStructId,
  timestampNow,
  getSettingsBlobSnapshot,
  getSettingsBlobServer,
  subscribeSettings,
  parseVarOptions,
} from "./store";
import { CUSTOMER_TYPES, settingsSeed } from "./config";

const SLOT = "printing";
const CUSTOMERS = ["P&G (ยาสีฟัน)", "P&G (ยาสระผม)", "ลูกค้าตัวอย่าง 1"];
const YEARS = ["2026", "2027", "2028", "2029", "2030", "2031"];
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
const PRINT_TYPES = ["Offset", "Silkscreen", "Digital", "Gravure", "Flexo", "Letterpress"];
const VARNISH = ["Matte", "Gloss", "Soft touch", "Spot UV"];

type Tier = { id: string; moq: string; costPerSqm: string };
type Block = { id: string; colors: string; printType: string; varnish: string; tiers: Tier[] };
type Draft = { name: string; custType: string; customer: string; year: string; quarter: string; volume: string; blocks: Block[] };

let seq = 0;
const uid = (p: string) => `${p}${(seq += 1)}`;
const makeTier = (): Tier => ({ id: uid("t"), moq: "", costPerSqm: "" });
const makeBlock = (): Block => ({ id: uid("b"), colors: "", printType: "", varnish: "", tiers: [makeTier()] });

function SelField({ label, options, value, onChange, required, small }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void; required?: boolean; small?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={small ? "h-9 w-full" : "w-full"}><SelectValue placeholder="เลือก" /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}
function TxtField({ label, value, onChange, required }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Input value={value} placeholder="ระบุ" onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function LockedField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}</Label>
      <div className="flex h-9 items-center justify-between rounded-md border bg-muted px-3 text-sm text-muted-foreground">
        {value || "-"}<Lock className="size-3.5" aria-hidden />
      </div>
    </div>
  );
}

export function KimpackPrintingForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const editing = sp.get("edit") === "1";
  const copying = sp.get("copy") === "1";
  const fromRow = editing || copying;
  const clean = (v: string | null) => (v && v !== "-" ? v : "");

  const recId = sp.get("id") ?? undefined;
  const rec = recId ? getStructRecord(SLOT, recId) : undefined;
  const d = rec?.draft as Partial<Draft> | undefined;

  const ctx = { customer: sp.get("customer") ?? undefined, year: sp.get("year") ?? undefined, quarter: sp.get("quarter") ?? undefined };
  const hasCtx = !fromRow && !!(ctx.customer || ctx.year || ctx.quarter);

  const [name, setName] = useState(d?.name ?? (fromRow ? clean(sp.get("name")) : ""));
  const [custType, setCustType] = useState(d?.custType ?? (fromRow ? clean(sp.get("type")) : ""));
  const [customer, setCustomer] = useState(d?.customer ?? ctx.customer ?? (fromRow ? clean(sp.get("customer")) : ""));
  const [year, setYear] = useState(d?.year ?? ctx.year ?? (fromRow ? clean(sp.get("year")) : ""));
  const [quarter, setQuarter] = useState(d?.quarter ?? ctx.quarter ?? (fromRow ? clean(sp.get("quarter")) : ""));
  const [volume, setVolume] = useState(d?.volume ?? (fromRow ? clean(sp.get("volume")) : ""));
  const [blocks, setBlocks] = useState<Block[]>(d?.blocks?.length ? d.blocks : [makeBlock()]);

  function save() {
    const draft: Draft = { name, custType, customer, year, quarter, volume, blocks };
    const row = { name: name || "-", customer: customer || "-", type: custType || "-", year: year || "-", quarter: quarter || "-", status: "active", volume: volume || "-", modified: timestampNow() };
    if (editing && recId) updateStructRecord(SLOT, { id: recId, row, draft });
    else saveStructRecord(SLOT, { id: newStructId(SLOT), row, draft });
    router.push("/kimpack/printing");
  }

  const title = editing ? "แก้ไขข้อมูลการพิมพ์" : copying ? "คัดลอกข้อมูลการพิมพ์" : "ตั้งข้อมูลการพิมพ์";
  const patchBlock = (bi: number, p: Partial<Block>) => setBlocks((a) => a.map((b, i) => (i === bi ? { ...b, ...p } : b)));

  // ประเภทการพิมพ์ / เคลือบเงา options from ตัวแปรการพิมพ์ master data (item 14),
  // falling back to the built-in list when a variable has no active options.
  const blob = useSyncExternalStore(subscribeSettings, getSettingsBlobSnapshot, getSettingsBlobServer);
  const printVars = useMemo(() => blob["printing-parameters"] ?? settingsSeed("printing-parameters"), [blob]);
  const printVarOpts = useMemo(() => {
    return (name: string, fallback: string[]) => {
      const row = printVars.find((r) => String(r.name) === name);
      const opts = parseVarOptions(row)
        .filter((o) => String(o.status ?? "เปิดใช้งาน") !== "ปิดใช้งาน")
        .map((o) => o.name)
        .filter(Boolean);
      return opts.length ? opts : fallback;
    };
  }, [printVars]);
  const patchTier = (bi: number, ti: number, p: Partial<Tier>) =>
    setBlocks((a) => a.map((b, i) => (i === bi ? { ...b, tiers: b.tiers.map((t, j) => (j === ti ? { ...t, ...p } : t)) } : b)));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/printing"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/printing">ยกเลิก</Link></Button>
          <Button onClick={save}>บันทึก</Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        {hasCtx && (
          <h2 className="mb-4 flex items-center gap-2 text-sm font-medium">
            <Lock className="size-4" aria-hidden />ข้อมูลอ้างอิง (ล็อกจากหน้าภาพรวมสถานะ)
          </h2>
        )}
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <TxtField label="ชื่อข้อมูลการพิมพ์" value={name} onChange={setName} />
          <SelField label="ประเภทลูกค้า" required options={CUSTOMER_TYPES} value={custType} onChange={setCustType} />
          {hasCtx ? <LockedField label="ชื่อลูกค้า" value={ctx.customer} /> : <SelField label="ชื่อลูกค้า" options={CUSTOMERS} value={customer} onChange={setCustomer} />}
          {hasCtx ? <LockedField label="ปี" value={ctx.year} /> : <SelField label="ปี" required options={YEARS} value={year} onChange={setYear} />}
          {hasCtx ? <LockedField label="Quarter" value={ctx.quarter} /> : <SelField label="Quarter" required options={QUARTERS} value={quarter} onChange={setQuarter} />}
          <TxtField label="Annual volume" value={volume} onChange={setVolume} />
        </div>
      </div>

      {/* print blocks — each block prints on its own MOQ price ladder */}
      {blocks.map((b, bi) => (
        <div key={b.id} className="rounded-xl border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium">บล็อกการพิมพ์ #{bi + 1}</h2>
            {blocks.length > 1 && (
              <Button variant="ghost" size="sm" onClick={() => setBlocks((a) => a.filter((_, i) => i !== bi))}>
                <Trash2 className="size-4" />ลบ
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
            <TxtField label="จำนวนสี" required value={b.colors} onChange={(v) => patchBlock(bi, { colors: v })} />
            <SelField label="ประเภทการพิมพ์" required options={printVarOpts("ประเภทการพิมพ์", PRINT_TYPES)} value={b.printType} onChange={(v) => patchBlock(bi, { printType: v })} />
            <SelField label="เคลือบเงา" options={printVarOpts("เคลือบเงา", VARNISH)} value={b.varnish} onChange={(v) => patchBlock(bi, { varnish: v })} />
          </div>

          <p className="mb-2 mt-5 text-sm font-medium">ค่าพิมพ์ต่อ MOQ</p>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[240px]">MOQ</TableHead>
                  <TableHead className="w-[220px]">ค่าพิมพ์ (฿/ตรม)</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {b.tiers.map((t, ti) => (
                  <TableRow key={t.id}>
                    <TableCell>
                      <Input className="h-8 w-40" placeholder="เช่น 10,000" value={t.moq} onChange={(e) => patchTier(bi, ti, { moq: e.target.value })} />
                    </TableCell>
                    <TableCell>
                      <Input className="h-8 w-32" inputMode="decimal" placeholder="0.00" value={t.costPerSqm} onChange={(e) => patchTier(bi, ti, { costPerSqm: e.target.value })} />
                    </TableCell>
                    <TableCell className="text-right">
                      {b.tiers.length > 1 && (
                        <Button variant="ghost" size="icon" aria-label={`ลบ MOQ ${ti + 1}`} onClick={() => patchBlock(bi, { tiers: b.tiers.filter((_, j) => j !== ti) })}>
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => patchBlock(bi, { tiers: [...b.tiers, makeTier()] })}>
            <Plus className="size-4" />เพิ่ม MOQ
          </Button>
        </div>
      ))}

      <Button variant="outline" className="self-start" onClick={() => setBlocks((a) => [...a, makeBlock()])}>
        <Plus className="size-4" />เพิ่มบล็อกการพิมพ์
      </Button>
    </div>
  );
}
