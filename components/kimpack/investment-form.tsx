"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Lock, Plus, TrendingUp, Trash2 } from "lucide-react";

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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  INVESTMENT_DEFAULT_RATE_PCT,
  INVESTMENT_TERMS,
  investmentCustomers,
  computeInvestment,
  baht,
  type InvestItem,
} from "./config";
import { RecordsSummary } from "./records-summary";
import {
  getInvestmentSnapshot,
  getInvestmentServerSnapshot,
  subscribeInvestment,
  saveInvestmentRecord,
  newInvestId,
  timestampNow,
  type InvestmentRecord,
} from "./store";

const money = (n: number) =>
  `฿${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type Row = { name: string; amount: string; termMonths: string; ratePct: string };
const makeRow = (): Row => ({ name: "", amount: "", termMonths: "36", ratePct: String(INVESTMENT_DEFAULT_RATE_PCT) });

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

function SelectField({ label, options, value, onChange, optional }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void; optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">
        {label}
        {!optional && <span className="text-destructive"> *</span>}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue placeholder="เลือก" /></SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>{o}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function KimpackInvestmentForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const ctx = { customer: sp.get("customer") ?? undefined, year: sp.get("year") ?? undefined, quarter: sp.get("quarter") ?? undefined };
  const hasCtx = !!(ctx.customer || ctx.year || ctx.quarter);
  const savedRecords = useSyncExternalStore(subscribeInvestment, getInvestmentSnapshot, getInvestmentServerSnapshot);

  const [customer, setCustomer] = useState(ctx.customer ?? "");
  const [year, setYear] = useState(ctx.year ?? "");
  const [quarter, setQuarter] = useState(ctx.quarter ?? "");
  const [name, setName] = useState("");
  const [monthlyVolume, setMonthlyVolume] = useState("");
  const [rows, setRows] = useState<Row[]>([makeRow()]);
  const [saved, setSaved] = useState(false);

  const effCustomer = hasCtx ? (ctx.customer ?? "") : customer;

  const items: InvestItem[] = rows.map((r) => ({
    name: r.name,
    amount: parseFloat(r.amount) || 0,
    termMonths: parseInt(r.termMonths, 10) || 0,
    ratePct: parseFloat(r.ratePct) || 0,
  }));
  const monthlyVol = parseFloat(monthlyVolume) || 0;
  const breakdown = computeInvestment(items, monthlyVol);

  const canSave = rows.some((r) => r.amount && parseFloat(r.amount) > 0);

  function save() {
    const rec: InvestmentRecord = {
      id: newInvestId(),
      name: name || "-",
      customer: effCustomer || "-",
      year: (hasCtx ? ctx.year : year) || "-",
      quarter: (hasCtx ? ctx.quarter : quarter) || "-",
      modified: timestampNow(),
      itemCount: items.filter((i) => i.amount > 0).length,
      totalPrincipal: Number(breakdown.totalPrincipal.toFixed(2)),
      totalMonthly: Number(breakdown.totalMonthly.toFixed(2)),
      perUnit: Number(breakdown.perUnit.toFixed(4)),
    };
    saveInvestmentRecord(rec);
    setSaved(true);
    router.push("/kimpack/investment");
  }

  const patch = (i: number, p: Partial<Row>) => setRows((arr) => arr.map((x, idx) => (idx === i ? { ...x, ...p } : x)));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/investment"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">ตั้งต้นทุนการลงทุน</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/investment">ยกเลิก</Link></Button>
          <Button onClick={save} disabled={saved || !canSave}>{saved ? "บันทึกแล้ว…" : "บันทึก"}</Button>
        </div>
      </div>

      <RecordsSummary
        title="ต้นทุนการลงทุนที่บันทึกแล้ว"
        columns={[
          { key: "name", label: "ชื่อ" },
          { key: "customer", label: "ลูกค้า" },
          { key: "quarter", label: "Quarter" },
          { key: "principal", label: "เงินลงทุนรวม", align: "right" },
          { key: "perUnit", label: "฿/หลอด", align: "right" },
        ]}
        rows={savedRecords.map((r) => ({
          name: r.name,
          customer: r.customer,
          quarter: r.quarter,
          principal: money(r.totalPrincipal),
          perUnit: baht(r.perUnit),
        }))}
        emptyText="ยังไม่มีต้นทุนการลงทุนที่บันทึก"
      />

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
              <SelectField label="ชื่อลูกค้า" options={investmentCustomers} value={customer} onChange={setCustomer} optional />
              <SelectField label="ปี" options={["2025", "2026", "2027"]} value={year} onChange={setYear} optional />
              <SelectField label="Quarter" options={["Q1", "Q2", "Q3", "Q4"]} value={quarter} onChange={setQuarter} optional />
            </>
          )}
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ชื่อรายการ</Label>
            <Input placeholder="เช่น แม่พิมพ์ Colgate 50g" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">จำนวนผลิตต่อเดือน<span className="text-destructive"> *</span></Label>
            <div className="flex items-center gap-2">
              <Input type="number" inputMode="decimal" placeholder="เช่น 100000" value={monthlyVolume} onChange={(e) => setMonthlyVolume(e.target.value)} />
              <span className="whitespace-nowrap text-sm text-muted-foreground">หลอด/เดือน</span>
            </div>
          </div>
        </div>
      </div>

      {/* BR-D1 — multi-item investment table with PMT amortisation */}
      <div className="rounded-xl border bg-card p-6">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-medium">รายการลงทุน (แม่พิมพ์ / อุปกรณ์)</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              คำนวณค่าตัดจำหน่ายรายเดือนแบบ PMT ต่อรายการ (BR-D1) — เพิ่มได้หลายรายการ
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setRows((r) => [...r, makeRow()])}>
            <Plus className="size-4" />
            เพิ่มรายการ
          </Button>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px]">รายการ</TableHead>
                <TableHead className="w-[160px]">เงินลงทุน (฿)</TableHead>
                <TableHead className="w-[150px]">ระยะเวลา (เดือน)</TableHead>
                <TableHead className="w-[130px]">ดอกเบี้ย/ปี %</TableHead>
                <TableHead className="text-right">ค่าตัดจำหน่าย/เดือน</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Input className="h-8" placeholder="เช่น แม่พิมพ์หลอด" value={r.name} onChange={(e) => patch(i, { name: e.target.value })} />
                  </TableCell>
                  <TableCell>
                    <Input className="h-8 w-32" inputMode="decimal" placeholder="0.00" value={r.amount} onChange={(e) => patch(i, { amount: e.target.value })} />
                  </TableCell>
                  <TableCell>
                    <Select value={r.termMonths} onValueChange={(v) => patch(i, { termMonths: v })}>
                      <SelectTrigger className="h-8 w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {INVESTMENT_TERMS.map((t) => (
                          <SelectItem key={t} value={String(t)}>{t} เดือน</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input className="h-8 w-20" inputMode="decimal" value={r.ratePct} onChange={(e) => patch(i, { ratePct: e.target.value })} />
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{money(breakdown.rows[i]?.monthly ?? 0)}</TableCell>
                  <TableCell className="text-right">
                    {rows.length > 1 && (
                      <Button variant="ghost" size="icon" aria-label={`ลบรายการ ${i + 1}`} onClick={() => setRows((arr) => arr.filter((_, idx) => idx !== i))}>
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">รวม</TableCell>
                <TableCell className="font-semibold tabular-nums">{money(breakdown.totalPrincipal)}</TableCell>
                <TableCell colSpan={2} />
                <TableCell className="text-right font-semibold tabular-nums">{money(breakdown.totalMonthly)}</TableCell>
                <TableCell />
              </TableRow>
            </TableFooter>
          </Table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          * ค่าตัดจำหน่ายคำนวณด้วยสูตร PMT มาตรฐาน — ดอกเบี้ยเป็น placeholder ({INVESTMENT_DEFAULT_RATE_PCT}%/ปี) รอไฟล์สูตรจริงจาก Kim Pack (BRU-11 · §8.3 #5)
        </p>
      </div>

      {/* BR-D2 — investment shown as a separate trackable total alongside production cost */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="flex items-center gap-2 text-base font-medium">
          <TrendingUp className="size-4" />
          สรุปต้นทุนการลงทุน
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1 rounded-lg border bg-muted/60 p-4">
            <span className="text-sm text-muted-foreground">เงินลงทุนรวม</span>
            <span className="text-2xl font-semibold tabular-nums">{money(breakdown.totalPrincipal)}</span>
            <span className="text-xs text-muted-foreground">{breakdown.rows.filter((r) => r.item.amount > 0).length} รายการ</span>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border bg-muted/60 p-4">
            <span className="text-sm text-muted-foreground">ค่าตัดจำหน่าย/เดือน</span>
            <span className="text-2xl font-semibold tabular-nums">{money(breakdown.totalMonthly)}</span>
            <span className="text-xs text-muted-foreground">รวมทุกรายการ (PMT)</span>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border bg-muted/60 p-4">
            <span className="text-sm text-muted-foreground">ต้นทุนลงทุน/หลอด</span>
            <span className="text-2xl font-semibold tabular-nums" style={{ color: "var(--kim-partial)" }}>{baht(breakdown.perUnit)}</span>
            <span className="text-xs text-muted-foreground">{monthlyVol > 0 ? `${monthlyVol.toLocaleString()} หลอด/เดือน` : "ระบุจำนวนผลิต/เดือน"}</span>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          * ต้นทุนลงทุนแสดงเป็นยอดแยกที่ติดตามได้ (BR-D2) — ดูควบคู่กับต้นทุนการผลิตในโครงสร้างราคารวม ไม่รวมเข้าราคาฐานโดยอัตโนมัติ
        </p>
      </div>
    </div>
  );
}
