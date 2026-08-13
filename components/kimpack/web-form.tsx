"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Lock, Plus, Trash2 } from "lucide-react";

import { baht, settingsSeed, CUSTOMER_TYPES } from "./config";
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

// Option sets mirror the real app (ตั้งค่าตัวแปร drives these; static here for the prototype).
const CUSTOMERS = ["P&G (ยาสีฟัน)", "P&G (ยาสระผม)", "ลูกค้าตัวอย่าง 1"];
const YEARS = ["2026", "2027", "2028", "2029", "2030", "2031"];
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
// Fallback used only when the "ตั้งค่า Laminate web" settings page has no active rows.
const LAMINATE_WEB_FALLBACK = ["ABL(ขาว)", "ABL(ใส)", "PBL", "rPBL", "Transparent Web(Clear)"];
const LAYERS1 = ["LLDPE", "LLDPE-HDPE", "MLLDPE", "MLLDPE-HDPE", "MLLDPE-HDPE-EXP", "Transparent-HDPE", "MPET", "PET"];
const LAYERS2 = ["Non EVOH", "EVOH 5 mc.", "EVOH 8 mc.", "EVOH 15 mc.", "EVOH 20 mc.", "EVOH 25 mc."];
const LAYERS3 = ["PCR"];
const THICKNESS = ["200/12", "250/12", "302/12", "350/12", "285/20", "175", "210", "220", "240", "250", "280", "300", "340", "350", "380", "400", "420"];
// Color 1/2/3 share one palette; real list comes from ตัวแปร Web master data (item 13).
const WEB_COLORS = ["ขาว", "ดำ", "ใส", "เงิน", "ทอง", "แดง", "น้ำเงิน", "เขียว", "เหลือง", "ตามสั่ง"];

type Spec = {
  id: string;
  name: string;
  layer1: string; layer2: string; layer3: string; layersPct: string; thickness: string;
  color1: string; color2: string; color3: string; colorPct: string;
  diameter: string; tubeLength: string; // item 1 — drive จำนวนหลอด/ตรม
  webCost: string; // ค่า Web (฿/ตรม) — input; ฿/หลอด is derived
};
type Laminate = { id: string; laminateWeb: string; specs: Spec[] };
type WebDraft = { name: string; custType: string; customer: string; year: string; quarter: string; volume: string; laminates: Laminate[] };

let seq = 0;
const uid = (p: string) => `${p}${(seq += 1)}`;
const makeSpec = (): Spec => ({
  id: uid("s"), name: "", layer1: "", layer2: "", layer3: "", layersPct: "", thickness: "",
  color1: "", color2: "", color3: "", colorPct: "", diameter: "", tubeLength: "", webCost: "",
});
const makeLaminate = (): Laminate => ({ id: uid("l"), laminateWeb: "", specs: [makeSpec()] });

function SelField({ label, options, value, onChange, required, placeholder = "เลือก" }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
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
function ReadonlyField({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}</Label>
      <div className="flex h-9 items-center rounded-md border bg-muted/50 px-3 text-sm font-medium tabular-nums">
        {value}
      </div>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function KimpackWebForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const editing = sp.get("edit") === "1";
  const copying = sp.get("copy") === "1";
  const fromRow = editing || copying;
  const clean = (v: string | null) => (v && v !== "-" ? v : "");

  const ctx = { customer: sp.get("customer") ?? undefined, year: sp.get("year") ?? undefined, quarter: sp.get("quarter") ?? undefined };
  const hasCtx = !fromRow && !!(ctx.customer || ctx.year || ctx.quarter);

  // Settings-driven option lists (ตั้งค่า Laminate web / Diameter). Editing those
  // settings pages flows through here. Diameter also carries หน้ากว้าง Web/หลอด (mm).
  const blob = useSyncExternalStore(subscribeSettings, getSettingsBlobSnapshot, getSettingsBlobServer);
  const laminateOpts = useMemo(() => {
    const n = settingNames(blob["laminate"] ?? settingsSeed("laminate"));
    return n.length ? n : LAMINATE_WEB_FALLBACK;
  }, [blob]);
  // Web variable options from master data (ตัวแปร Web, item 6) — falls back to
  // the built-in list when a variable has no active options yet.
  const webVars = useMemo(() => blob["web-parameters"] ?? settingsSeed("web-parameters"), [blob]);
  const webVarOpts = useMemo(() => {
    return (name: string, fallback: string[]) => {
      const row = webVars.find((r) => String(r.name) === name);
      const opts = parseVarOptions(row)
        .filter((o) => String(o.status ?? "เปิดใช้งาน") !== "ปิดใช้งาน")
        .map((o) => o.name)
        .filter(Boolean);
      return opts.length ? opts : fallback;
    };
  }, [webVars]);

  const diaRows = useMemo(() => blob["diameter"] ?? settingsSeed("diameter"), [blob]);
  const diaOpts = useMemo(() => settingNames(diaRows), [diaRows]);
  const diaWidth = useMemo(
    () => Object.fromEntries(diaRows.map((r) => [String(r.name), Number(r.width) || 0])),
    [diaRows],
  );
  // จำนวนหลอด/ตรม = 1,000,000 mm²/m² ÷ (หน้ากว้าง Web/หลอด × ความยาวหลอด)
  const tubesPerSqm = (s: Spec) => {
    const w = diaWidth[s.diameter] || 0;
    const l = parseFloat(s.tubeLength) || 0;
    return w > 0 && l > 0 ? 1_000_000 / (w * l) : 0;
  };

  const recId = sp.get("id") ?? undefined;
  const rec = recId ? getStructRecord("web", recId) : undefined;
  const d = rec?.draft as WebDraft | undefined;

  const [name, setName] = useState(d?.name ?? (fromRow ? clean(sp.get("name")) : ""));
  const [custType, setCustType] = useState(d?.custType ?? (fromRow ? clean(sp.get("type")) : ""));
  const [customer, setCustomer] = useState(d?.customer ?? ctx.customer ?? (fromRow ? clean(sp.get("customer")) : ""));
  const [year, setYear] = useState(d?.year ?? ctx.year ?? (fromRow ? clean(sp.get("year")) : ""));
  const [quarter, setQuarter] = useState(d?.quarter ?? ctx.quarter ?? (fromRow ? clean(sp.get("quarter")) : ""));
  const [volume, setVolume] = useState(d?.volume ?? (fromRow ? clean(sp.get("volume")) : ""));
  const [laminates, setLaminates] = useState<Laminate[]>(d?.laminates?.length ? d.laminates : [makeLaminate()]);

  const title = editing ? "แก้ไขโครงสร้าง web" : copying ? "คัดลอกโครงสร้าง web" : "ตั้งโครงสร้าง web";

  function save() {
    const draft: WebDraft = { name, custType, customer, year, quarter, volume, laminates };
    const row = { name: name || "-", customer: customer || "-", type: custType || "-", year: year || "-", quarter: quarter || "-", volume: volume || "-", modified: timestampNow() };
    if (editing && recId) updateStructRecord("web", { id: recId, row, draft });
    else saveStructRecord("web", { id: newStructId("web"), row, draft });
    router.push("/kimpack/web");
  }

  const patchLam = (li: number, p: Partial<Laminate>) =>
    setLaminates((arr) => arr.map((l, i) => (i === li ? { ...l, ...p } : l)));
  const patchSpec = (li: number, si: number, p: Partial<Spec>) =>
    setLaminates((arr) => arr.map((l, i) => (i === li ? { ...l, specs: l.specs.map((s, j) => (j === si ? { ...s, ...p } : s)) } : l)));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/web"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/web">ยกเลิก</Link></Button>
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
          <TxtField label="ชื่อโครงสร้าง web" value={name} onChange={setName} />
          <SelField label="ประเภทลูกค้า" required options={CUSTOMER_TYPES} value={custType} onChange={setCustType} />
          {hasCtx ? <LockedField label="ชื่อลูกค้า" value={ctx.customer} /> : <SelField label="ชื่อลูกค้า" options={CUSTOMERS} value={customer} onChange={setCustomer} />}
          {hasCtx ? <LockedField label="ปี" value={ctx.year} /> : <SelField label="ปี" required options={YEARS} value={year} onChange={setYear} />}
          {hasCtx ? <LockedField label="Quarter" value={ctx.quarter} /> : <SelField label="Quarter" required options={QUARTERS} value={quarter} onChange={setQuarter} />}
          <TxtField label="Annual volume" value={volume} onChange={setVolume} />
        </div>
      </div>

      {/* Laminate Web sections */}
      {laminates.map((lam, li) => (
        <div key={lam.id} className="rounded-xl border bg-card p-6">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div className="flex-1">
              <SelField label="Laminate Web" required options={laminateOpts} value={lam.laminateWeb} onChange={(v) => patchLam(li, { laminateWeb: v })} />
            </div>
            {laminates.length > 1 && (
              <Button variant="ghost" size="sm" onClick={() => setLaminates((arr) => arr.filter((_, i) => i !== li))}>
                <Trash2 className="size-4" />ลบ
              </Button>
            )}
          </div>

          {lam.specs.map((s, si) => (
            <div key={s.id} className="mb-4 rounded-lg border bg-muted/20 p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">ข้อมูล Web #{si + 1}</span>
                {lam.specs.length > 1 && (
                  <Button variant="ghost" size="icon" aria-label="ลบข้อมูล Web" onClick={() => patchLam(li, { specs: lam.specs.filter((_, j) => j !== si) })}>
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
              <div className="mb-4">
                <TxtField label="ชื่อสเปค" required value={s.name} onChange={(v) => patchSpec(li, si, { name: v })} />
              </div>

              <p className="mb-2 text-sm font-medium">Group 1</p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
                <SelField label="Layers 1" options={webVarOpts("Layers 1", LAYERS1)} value={s.layer1} onChange={(v) => patchSpec(li, si, { layer1: v })} />
                <SelField label="Layers 2" options={webVarOpts("Layers 2", LAYERS2)} value={s.layer2} onChange={(v) => patchSpec(li, si, { layer2: v })} />
                <SelField label="Layers 3" options={webVarOpts("Layers 3", LAYERS3)} value={s.layer3} onChange={(v) => patchSpec(li, si, { layer3: v })} />
                <TxtField label="Layers %" value={s.layersPct} onChange={(v) => patchSpec(li, si, { layersPct: v })} />
                <SelField label="Total Thickness" options={webVarOpts("Total Thickness", THICKNESS)} value={s.thickness} onChange={(v) => patchSpec(li, si, { thickness: v })} />
              </div>

              <p className="mb-2 mt-5 text-sm font-medium">Group 2</p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
                <SelField label="Color 1" options={webVarOpts("Color 1", WEB_COLORS)} value={s.color1} onChange={(v) => patchSpec(li, si, { color1: v })} />
                <SelField label="Color 2" options={webVarOpts("Color 2", WEB_COLORS)} value={s.color2} onChange={(v) => patchSpec(li, si, { color2: v })} />
                <SelField label="Color 3" options={webVarOpts("Color 3", WEB_COLORS)} value={s.color3} onChange={(v) => patchSpec(li, si, { color3: v })} />
                <TxtField label="Color %" value={s.colorPct} onChange={(v) => patchSpec(li, si, { colorPct: v })} />
              </div>

              <p className="mb-2 mt-5 text-sm font-medium">ต้นทุน Web</p>
              {(() => {
                const t = tubesPerSqm(s);
                const perSqm = parseFloat(s.webCost) || 0;
                const perTube = t > 0 ? perSqm / t : 0;
                return (
                  <div className="grid grid-cols-1 items-start gap-x-6 gap-y-5 md:grid-cols-4">
                    <SelField label="Diameter" options={diaOpts} value={s.diameter} onChange={(v) => patchSpec(li, si, { diameter: v })} />
                    <TxtField label="ความยาวหลอด (mm)" value={s.tubeLength} onChange={(v) => patchSpec(li, si, { tubeLength: v })} />
                    <TxtField label="ค่า Web (฿/ตรม)" value={s.webCost} onChange={(v) => patchSpec(li, si, { webCost: v })} />
                    <ReadonlyField
                      label="จำนวนหลอด/ตรม"
                      value={t > 0 ? t.toFixed(1) : "—"}
                      hint={s.diameter && s.tubeLength ? "= 1,000,000 ÷ (หน้ากว้าง × ความยาว)" : "เลือก Diameter + ความยาวหลอด"}
                    />
                    <ReadonlyField
                      label="ค่า Web (฿/หลอด)"
                      value={perTube > 0 ? baht(perTube) : "—"}
                      hint={perTube > 0 ? "= ค่า Web (฿/ตรม) ÷ จำนวนหลอด/ตรม" : "ต้องมีค่า/ตรม + จำนวนหลอด/ตรม"}
                    />
                  </div>
                );
              })()}
            </div>
          ))}

          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => patchLam(li, { specs: [...lam.specs, makeSpec()] })}>
              <Plus className="size-4" />เพิ่มข้อมูล Web
            </Button>
          </div>
        </div>
      ))}

      <Button variant="outline" className="self-start" onClick={() => setLaminates((arr) => [...arr, makeLaminate()])}>
        <Plus className="size-4" />เพิ่ม Laminate Web
      </Button>
    </div>
  );
}
