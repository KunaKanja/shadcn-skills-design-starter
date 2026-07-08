"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, Lock, Ship } from "lucide-react";

import { cn } from "@/lib/utils";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  INCOTERMS,
  PALLET_TYPES,
  SHRINK_WRAP_PRICE,
  FREIGHT_PORTS,
  DESTINATIONS,
  FREIGHT_CURRENCIES,
  INSURANCE_RATE_PCT,
  EXPORT_COMPONENT_LABEL,
  cartonSuppliers,
  exportCustomers,
  computeExport,
  baht,
  type ExportComponent,
} from "./config";
import {
  getCartonBlobSnapshot,
  getCartonBlobServer,
  subscribeCartonSuppliers,
  saveExportRecord,
  updateExportRecord,
  getExportRecord,
  newExportId,
  timestampNow,
  type ExportRecord,
  type ExportDraft,
} from "./store";

const money = (n: number) =>
  `฿${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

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

function SelectField({ label, options, value, onChange, placeholder = "เลือก", optional }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void; placeholder?: string; optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">
        {label}
        {!optional && <span className="text-destructive"> *</span>}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>{o}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function NumField({ label, value, onChange, placeholder = "0", suffix, optional }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; suffix?: string; optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">
        {label}
        {!optional && <span className="text-destructive"> *</span>}
      </Label>
      <div className="flex items-center gap-2">
        <Input type="number" inputMode="decimal" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        {suffix && <span className="whitespace-nowrap text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}

export function KimpackExportForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const editId = sp.get("edit") ?? undefined;
  const copyId = sp.get("copy") ?? undefined;
  const srcId = editId ?? copyId;
  const editRec = srcId ? getExportRecord(srcId) : undefined;
  const d = editRec?.draft;
  const ctx = { customer: sp.get("customer") ?? undefined, year: sp.get("year") ?? undefined, quarter: sp.get("quarter") ?? undefined };
  const hasCtx = !srcId && !!(ctx.customer || ctx.year || ctx.quarter);

  const boxBlob = useSyncExternalStore(subscribeCartonSuppliers, getCartonBlobSnapshot, getCartonBlobServer);

  const [customer, setCustomer] = useState(d?.customer ?? ctx.customer ?? "");
  const [year, setYear] = useState(d?.year ?? ctx.year ?? "");
  const [quarter, setQuarter] = useState(d?.quarter ?? ctx.quarter ?? "");
  const [name, setName] = useState(d?.name ?? "");

  const [incoterm, setIncoterm] = useState(d?.incoterm ?? INCOTERMS[2].key); // default C&F
  const [freightType, setFreightType] = useState<"sea" | "air">(d?.freightType ?? "sea");
  const [port, setPort] = useState(d?.port ?? FREIGHT_PORTS[0]);
  const [destination, setDestination] = useState(d?.destination ?? "");
  const [currency, setCurrency] = useState(d?.currency ?? "USD");

  const [moqTubes, setMoqTubes] = useState(d?.moqTubes ?? "");
  const [tubesPerCarton, setTubesPerCarton] = useState(d?.tubesPerCarton ?? "200");
  const [cartonsPerPallet, setCartonsPerPallet] = useState(d?.cartonsPerPallet ?? "40");
  const [goodsValue, setGoodsValue] = useState(d?.goodsValue ?? "");
  const [inlandShipping, setInlandShipping] = useState(d?.inlandShipping ?? "");

  const [cartonSupplierId, setCartonSupplierId] = useState(d?.cartonSupplierId ?? "");
  const [cartonMoq, setCartonMoq] = useState(d?.cartonMoq ?? "");
  const [palletKey, setPalletKey] = useState(d?.palletKey ?? PALLET_TYPES[0].key);
  const [shrinkWrap, setShrinkWrap] = useState(d?.shrinkWrap ?? false);

  const [saved, setSaved] = useState(false);

  const effCustomer = hasCtx ? (ctx.customer ?? "") : customer;

  // BR-B4 — carton suppliers = config pool (general + this customer) + store-added
  const fromConfig = cartonSuppliers
    .filter((s) => s.customer === "*" || s.customer === effCustomer)
    .map((s) => ({ id: s.id, name: s.name, tiers: s.tiers.map((t) => ({ moq: t.moq, price: t.price })) }));
  const fromStore = (boxBlob[effCustomer] ?? []).map((e) => ({
    id: e.id,
    name: e.supplier,
    tiers: e.tiers.map((t) => ({ moq: t.moq, price: parseFloat(t.price) || 0 })),
  }));
  const cartonOptions = [...fromConfig, ...fromStore];

  const selectedCarton = cartonOptions.find((s) => s.id === cartonSupplierId);
  const cartonTier = selectedCarton?.tiers.find((t) => t.moq === cartonMoq);
  const cartonPrice = cartonTier?.price ?? 0;

  const term = INCOTERMS.find((t) => t.key === incoterm) ?? INCOTERMS[0];

  const breakdown = computeExport({
    incoterm,
    freightType,
    moqTubes: parseFloat(moqTubes) || 0,
    tubesPerCarton: parseFloat(tubesPerCarton) || 0,
    cartonsPerPallet: parseFloat(cartonsPerPallet) || 0,
    cartonPrice,
    palletKey,
    shrinkWrap,
    inlandShipping: parseFloat(inlandShipping) || 0,
    goodsValue: parseFloat(goodsValue) || 0,
  });

  const canSave = !!(parseFloat(moqTubes) > 0 && cartonSupplierId && cartonMoq);

  function save() {
    const effYear = (hasCtx ? ctx.year : year) || "-";
    const effQuarter = (hasCtx ? ctx.quarter : quarter) || "-";
    const draft: ExportDraft = {
      customer: effCustomer, year: effYear === "-" ? "" : effYear, quarter: effQuarter === "-" ? "" : effQuarter, name,
      incoterm, freightType, port, destination, currency,
      moqTubes, tubesPerCarton, cartonsPerPallet, goodsValue, inlandShipping,
      cartonSupplierId, cartonMoq, palletKey, shrinkWrap,
    };
    const rec: ExportRecord = {
      id: editId ?? newExportId(),
      name: name || "-",
      customer: effCustomer || "-",
      year: effYear,
      quarter: effQuarter,
      incoterm: term.label,
      freightType: freightType === "sea" ? "เรือ" : "อากาศ",
      destination: destination || "-",
      modified: timestampNow(),
      total: Number(breakdown.total.toFixed(2)),
      perTube: Number(breakdown.perTube.toFixed(4)),
      draft,
    };
    if (editId) updateExportRecord(rec);
    else saveExportRecord(rec);
    setSaved(true);
    router.push("/kimpack/export");
  }

  const COMP_ROWS: { key: ExportComponent; value: number }[] = [
    { key: "packing", value: breakdown.packingCost },
    { key: "shipping", value: breakdown.shippingCost },
    { key: "freight", value: breakdown.freightCost },
    { key: "insurance", value: breakdown.insuranceCost },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/export"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{editId ? "แก้ไขต้นทุน Export" : copyId ? "คัดลอกต้นทุน Export" : "ตั้งต้นทุน Export"}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/export">ยกเลิก</Link></Button>
          <Button onClick={save} disabled={saved || !canSave}>{saved ? "บันทึกแล้ว…" : "บันทึก"}</Button>
        </div>
      </div>

      {/* context — BR-G4 lock pattern */}
      <div className="rounded-xl border bg-card p-6">
        {hasCtx && (
          <h2 className="mb-4 flex items-center gap-2 text-sm font-medium">
            <Lock className="size-4" aria-hidden />
            ข้อมูลอ้างอิง (ล็อกจากหน้าภาพรวมสถานะ)
          </h2>
        )}
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-4">
          {hasCtx ? (
            <>
              <LockedField label="ชื่อลูกค้า" value={ctx.customer} />
              <LockedField label="ปี" value={ctx.year} />
              <LockedField label="Quarter" value={ctx.quarter} />
            </>
          ) : (
            <>
              <SelectField label="ชื่อลูกค้า" options={exportCustomers} value={customer} onChange={setCustomer} optional />
              <SelectField label="ปี" options={["2025", "2026", "2027"]} value={year} onChange={setYear} optional />
              <SelectField label="Quarter" options={["Q1", "Q2", "Q3", "Q4"]} value={quarter} onChange={setQuarter} optional />
            </>
          )}
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ชื่อรายการ</Label>
            <Input placeholder="เช่น Export CIF Rotterdam" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
      </div>

      {/* BR-B1 — Incoterms selector */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-base font-medium">Incoterms</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          เลือก Incoterms — ระบบจะกำหนดว่าต้นทุนตัวไหนถูกรวมในราคา Export โดยอัตโนมัติ (BR-B1)
        </p>
        <RadioGroup value={incoterm} onValueChange={setIncoterm} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {INCOTERMS.map((t) => {
            const active = t.key === incoterm;
            return (
              <label
                key={t.key}
                htmlFor={`inc-${t.key}`}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors",
                  active ? "border-primary bg-primary/5" : "hover:bg-muted/50",
                )}
              >
                <RadioGroupItem value={t.key} id={`inc-${t.key}`} className="mt-0.5" />
                <div className="flex flex-col gap-1.5">
                  <span className="font-medium">{t.label}</span>
                  <span className="text-sm text-muted-foreground">{t.note}</span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {t.includes.map((c) => (
                      <span key={c} className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                        {EXPORT_COMPONENT_LABEL[c]}
                      </span>
                    ))}
                  </div>
                </div>
              </label>
            );
          })}
        </RadioGroup>
      </div>

      {/* BR-B2 — shipping details */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-base font-medium">รายละเอียดการขนส่ง</h2>
        <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ประเภทเฟรท<span className="text-destructive"> *</span></Label>
            <RadioGroup value={freightType} onValueChange={(v) => setFreightType(v as "sea" | "air")} className="flex gap-6 pt-1.5">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="sea" id="ft-sea" />
                <Label htmlFor="ft-sea" className="cursor-pointer font-normal">ทางเรือ (คิดต่อตู้)</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="air" id="ft-air" />
                <Label htmlFor="ft-air" className="cursor-pointer font-normal">ทางอากาศ (คิดต่อกก.)</Label>
              </div>
            </RadioGroup>
          </div>
          <SelectField label="ท่าเรือต้นทาง" options={FREIGHT_PORTS} value={port} onChange={setPort} />
          <SelectField label="ประเทศปลายทาง" options={DESTINATIONS} value={destination} onChange={setDestination} placeholder="เลือกปลายทาง" />
          <SelectField label="สกุลเงิน" options={FREIGHT_CURRENCIES} value={currency} onChange={setCurrency} />
          <NumField label="MOQ (จำนวนหลอด)" value={moqTubes} onChange={setMoqTubes} placeholder="เช่น 500000" suffix="หลอด" />
          <NumField label="หลอด/กล่อง (tubes/carton)" value={tubesPerCarton} onChange={setTubesPerCarton} />
          <NumField label="กล่อง/พาเลท (cartons/pallet)" value={cartonsPerPallet} onChange={setCartonsPerPallet} />
          <NumField label="มูลค่าสินค้า (ฐานประกัน)" value={goodsValue} onChange={setGoodsValue} placeholder="0.00" suffix="฿" optional />
          {term.includes.includes("shipping") && (
            <NumField label="ขนส่งในประเทศถึงท่า" value={inlandShipping} onChange={setInlandShipping} placeholder="0.00" suffix="฿" optional />
          )}
        </div>
      </div>

      {/* BR-B4/B5/B6 — packing: carton + pallet + shrink wrap */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-base font-medium">การบรรจุ</h2>
        <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ซัพพลายเออร์กล่อง<span className="text-destructive"> *</span></Label>
            <Select value={cartonSupplierId} onValueChange={(v) => { setCartonSupplierId(v); setCartonMoq(""); }}>
              <SelectTrigger><SelectValue placeholder="เลือกจากฐานราคากล่อง" /></SelectTrigger>
              <SelectContent>
                {cartonOptions.length === 0 ? (
                  <SelectItem value="__none" disabled>ยังไม่มีซัพพลายเออร์กล่องของลูกค้านี้</SelectItem>
                ) : (
                  cartonOptions.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">MOQ กล่อง<span className="text-destructive"> *</span></Label>
            <Select value={cartonMoq} onValueChange={setCartonMoq} disabled={!selectedCarton}>
              <SelectTrigger><SelectValue placeholder="เลือก MOQ" /></SelectTrigger>
              <SelectContent>
                {(selectedCarton?.tiers ?? []).map((t) => (
                  <SelectItem key={t.moq} value={t.moq}>{t.moq} · {baht(t.price)}/กล่อง</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <SelectField
            label="ชนิดพาเลท"
            options={PALLET_TYPES.map((p) => p.label)}
            value={PALLET_TYPES.find((p) => p.key === palletKey)?.label ?? ""}
            onChange={(label) => setPalletKey(PALLET_TYPES.find((p) => p.label === label)?.key ?? palletKey)}
          />
        </div>
        <div className="mt-5 flex items-center justify-between rounded-lg border bg-muted/40 p-4">
          <div className="flex flex-col">
            <Label htmlFor="shrink" className="text-sm font-medium">Shrink wrap (add-on)</Label>
            <span className="text-xs text-muted-foreground">คิดเพิ่ม {baht(SHRINK_WRAP_PRICE)}/พาเลท (BR-B6)</span>
          </div>
          <Switch id="shrink" checked={shrinkWrap} onCheckedChange={setShrinkWrap} />
        </div>
      </div>

      {/* BR-B3/B7 — computed export cost breakdown */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="flex items-center gap-2 text-base font-medium">
          <Ship className="size-4" />
          สรุปต้นทุน Export
        </h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span>กล่องรวม <b className="text-foreground tabular-nums">{breakdown.cartons.toLocaleString()}</b> กล่อง</span>
          <span>พาเลท <b className="text-foreground tabular-nums">{breakdown.pallets.toLocaleString()}</b></span>
          {freightType === "sea" && (
            <span>ตู้คอนเทนเนอร์ <b className="text-foreground tabular-nums">{breakdown.containers < 1 ? breakdown.containers.toFixed(2) : breakdown.containers}</b>
              {breakdown.containers > 0 && breakdown.containers < 1 && <span className="ml-1">(น้อยกว่า 1 ตู้ · คิดตามสัดส่วน · BRU-4)</span>}
            </span>
          )}
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>องค์ประกอบต้นทุน</TableHead>
                <TableHead>สถานะตาม Incoterms</TableHead>
                <TableHead className="text-right">ต้นทุน (฿)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {COMP_ROWS.map(({ key, value }) => {
                const included = breakdown.included.includes(key);
                return (
                  <TableRow key={key} className={cn(!included && "opacity-50")}>
                    <TableCell className="font-medium">
                      {EXPORT_COMPONENT_LABEL[key]}
                      {key === "insurance" && (
                        <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                          {INSURANCE_RATE_PCT}% · placeholder รอสูตรจริง
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {included ? (
                        <span className="inline-flex items-center gap-1 text-sm" style={{ color: "var(--kim-done)" }}>
                          <Check className="size-3.5" /> รวมในราคา
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">ไม่รวม ({term.label})</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{included ? money(value) : "—"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">รวมต้นทุน Export ({term.label})</TableCell>
                <TableCell className="text-sm text-muted-foreground">{money(breakdown.perTube)} / หลอด</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{money(breakdown.total)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          * ต้นทุน Export ทั้งหมดถูกรวมเป็นค่าเดียวและส่งเข้ากลุ่ม “Export” ในโครงสร้างราคารวม (BR-B7)
        </p>
      </div>
    </div>
  );
}
