"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Lock, Plus, Trash2 } from "lucide-react";

import { settingsSeed } from "./config";
import {
  getSettingsBlobSnapshot,
  getSettingsBlobServer,
  subscribeSettings,
  settingNames,
  parseVarOptions,
  getStructRecord,
  saveStructRecord,
  updateStructRecord,
  newStructId,
  timestampNow,
} from "./store";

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

const CUSTOMER_TYPES = ["ลูกค้าทั่วไป", "ลูกค้าปลีก", "ลูกค้าพิเศษ", "ลูกค้าสถาบัน"];
const CUSTOMERS = ["P&G (ยาสีฟัน)", "P&G (ยาสระผม)", "ลูกค้าตัวอย่าง 1"];
const YEARS = ["2026", "2027", "2028", "2029", "2030", "2031"];
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
// Dynamic in the real app (settings-driven) — sensible defaults for the prototype.
// Fallbacks only — real values come from ตัวแปรหลอด master data (item 7/12).
const SHOULDER = ["standard", "oval", "flat"];
const NECK = ["white", "red"];
// Fallback used only when the "ตั้งค่า Diameter" settings page has no active rows.
const DIAMETERS_FALLBACK = ["ø13", "ø19", "ø22", "ø25", "ø28", "ø30", "ø35", "ø40", "ø50"];

type DiaRow = { id: string; diameter: string; shoulderCost: string; wasteComponent: string; wasteForming: string; expense: string };
type CostPanel = { id: string; shoulder: string; neck: string; rows: DiaRow[] };
type TubeDraft = { custType: string; customer: string; year: string; quarter: string; volume: string; panels: CostPanel[] };

let seq = 0;
const uid = (p: string) => `${p}${(seq += 1)}`;
const makeRow = (): DiaRow => ({ id: uid("d"), diameter: "", shoulderCost: "", wasteComponent: "", wasteForming: "", expense: "" });
const makePanel = (): CostPanel => ({ id: uid("p"), shoulder: "", neck: "", rows: [makeRow()] });

function SelField({ label, options, value, onChange, required, placeholder = "เลือก", small }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string; small?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={small ? "h-9 w-full" : "w-full"}><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
function TxtField({ label, value, onChange, required, placeholder = "ระบุ" }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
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

export function KimpackTubeForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const editing = sp.get("edit") === "1";
  const copying = sp.get("copy") === "1";
  const fromRow = editing || copying;
  const clean = (v: string | null) => (v && v !== "-" ? v : "");

  const ctx = { customer: sp.get("customer") ?? undefined, year: sp.get("year") ?? undefined, quarter: sp.get("quarter") ?? undefined };
  const hasCtx = !fromRow && !!(ctx.customer || ctx.year || ctx.quarter);

  const blob = useSyncExternalStore(subscribeSettings, getSettingsBlobSnapshot, getSettingsBlobServer);
  const diaOpts = useMemo(() => {
    const n = settingNames(blob["diameter"] ?? settingsSeed("diameter"));
    return n.length ? n : DIAMETERS_FALLBACK;
  }, [blob]);
  // Shoulder/Neck options from ตัวแปรหลอด master data (item 7), fallback to const.
  const tubeVars = useMemo(() => blob["tube-parameters"] ?? settingsSeed("tube-parameters"), [blob]);
  const tubeVarOpts = useMemo(() => {
    return (name: string, fallback: string[]) => {
      const row = tubeVars.find((r) => String(r.name) === name);
      const opts = parseVarOptions(row)
        .filter((o) => String(o.status ?? "เปิดใช้งาน") !== "ปิดใช้งาน")
        .map((o) => o.name)
        .filter(Boolean);
      return opts.length ? opts : fallback;
    };
  }, [tubeVars]);

  const recId = sp.get("id") ?? undefined;
  const rec = recId ? getStructRecord("tube", recId) : undefined;
  const d = rec?.draft as TubeDraft | undefined;

  const [custType, setCustType] = useState(d?.custType ?? (fromRow ? clean(sp.get("type")) : ""));
  const [customer, setCustomer] = useState(d?.customer ?? ctx.customer ?? (fromRow ? clean(sp.get("customer")) : ""));
  const [year, setYear] = useState(d?.year ?? ctx.year ?? (fromRow ? clean(sp.get("year")) : ""));
  const [quarter, setQuarter] = useState(d?.quarter ?? ctx.quarter ?? (fromRow ? clean(sp.get("quarter")) : ""));
  const [volume, setVolume] = useState(d?.volume ?? (fromRow ? clean(sp.get("volume")) : ""));
  const [panels, setPanels] = useState<CostPanel[]>(d?.panels?.length ? d.panels : [makePanel()]);

  const title = editing ? "แก้ไขโครงสร้างหลอด" : copying ? "คัดลอกโครงสร้างหลอด" : "ตั้งโครงสร้างหลอด";

  function save() {
    const draft: TubeDraft = { custType, customer, year, quarter, volume, panels };
    const row = { customer: customer || "-", type: custType || "-", year: year || "-", quarter: quarter || "-", volume: volume || "-", modified: timestampNow() };
    if (editing && recId) updateStructRecord("tube", { id: recId, row, draft });
    else saveStructRecord("tube", { id: newStructId("tube"), row, draft });
    router.push("/kimpack/tube");
  }

  const patchPanel = (pi: number, p: Partial<CostPanel>) => setPanels((arr) => arr.map((x, i) => (i === pi ? { ...x, ...p } : x)));
  const patchRow = (pi: number, ri: number, p: Partial<DiaRow>) =>
    setPanels((arr) => arr.map((x, i) => (i === pi ? { ...x, rows: x.rows.map((r, j) => (j === ri ? { ...r, ...p } : r)) } : x)));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/tube"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/tube">ยกเลิก</Link></Button>
          <Button onClick={save}>บันทึก</Button>
        </div>
      </div>

      {/* top fields */}
      <div className="rounded-xl border bg-card p-6">
        {hasCtx && (
          <h2 className="mb-4 flex items-center gap-2 text-sm font-medium">
            <Lock className="size-4" aria-hidden />ข้อมูลอ้างอิง (ล็อกจากหน้าภาพรวมสถานะ)
          </h2>
        )}
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <SelField label="ประเภทลูกค้า" required options={CUSTOMER_TYPES} value={custType} onChange={setCustType} />
          {hasCtx ? <LockedField label="ชื่อลูกค้า" value={ctx.customer} /> : <SelField label="ชื่อลูกค้า" options={CUSTOMERS} value={customer} onChange={setCustomer} />}
          {hasCtx ? <LockedField label="ปี" value={ctx.year} /> : <SelField label="ปี" required options={YEARS} value={year} onChange={setYear} />}
          {hasCtx ? <LockedField label="Quarter" value={ctx.quarter} /> : <SelField label="Quarter" required options={QUARTERS} value={quarter} onChange={setQuarter} />}
          <TxtField label="Annual volume" value={volume} onChange={setVolume} />
        </div>
      </div>

      {/* costing panels */}
      {panels.map((panel, pi) => (
        <div key={panel.id} className="rounded-xl border bg-card p-6">
          <div className="rounded-lg border bg-muted/20 p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="grid flex-1 grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                <SelField label="ประเภท Shoulder" required options={tubeVarOpts("ชนิดไหล่", SHOULDER)} value={panel.shoulder} onChange={(v) => patchPanel(pi, { shoulder: v })} />
                <SelField label="ประเภทต่อคอ" required options={tubeVarOpts("ชนิดคอหลอด", NECK)} value={panel.neck} onChange={(v) => patchPanel(pi, { neck: v })} />
              </div>
              {panels.length > 1 && (
                <Button variant="ghost" size="icon" aria-label="ลบการคิดค่าหลอด" onClick={() => setPanels((arr) => arr.filter((_, i) => i !== pi))}>
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>

            <div className="flex flex-col gap-4">
              {panel.rows.map((r, ri) => (
                <div key={r.id} className="grid grid-cols-1 items-end gap-x-4 gap-y-3 md:grid-cols-6">
                  <SelField small label="Diameter" options={diaOpts} value={r.diameter} onChange={(v) => patchRow(pi, ri, { diameter: v })} />
                  <TxtField label="ค่า Shoulder (฿/หลอด)" required value={r.shoulderCost} onChange={(v) => patchRow(pi, ri, { shoulderCost: v })} />
                  <TxtField label="Waste of component (฿/หลอด)" required value={r.wasteComponent} onChange={(v) => patchRow(pi, ri, { wasteComponent: v })} />
                  <TxtField label="Waste of tube forming (฿/หลอด)" required value={r.wasteForming} onChange={(v) => patchRow(pi, ri, { wasteForming: v })} />
                  <TxtField label="ค่า Expense (฿/หลอด)" required value={r.expense} onChange={(v) => patchRow(pi, ri, { expense: v })} />
                  <div>
                    {panel.rows.length > 1 && (
                      <Button variant="ghost" size="icon" aria-label={`ลบ diameter ${ri + 1}`} onClick={() => patchPanel(pi, { rows: panel.rows.filter((_, j) => j !== ri) })}>
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Button variant="outline" size="sm" className="mt-4" onClick={() => patchPanel(pi, { rows: [...panel.rows, makeRow()] })}>
              <Plus className="size-4" />เพิ่ม diameter
            </Button>
          </div>

          <div className="mt-4 flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setPanels((arr) => [...arr, makePanel()])}>
              <Plus className="size-4" />เพิ่มการคิดค่าหลอด
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
