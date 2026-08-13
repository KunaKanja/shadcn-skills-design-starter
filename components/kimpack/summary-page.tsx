"use client";

import { useMemo, useState } from "react";
import { History, Info, RotateCcw, Save, TrendingDown, TrendingUp, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  quarterCosts,
  assembleQuarter,
  prevQuarterAssembled,
  PREV_QUARTER,
  PRICE_COMPONENTS,
  ADJ_MONTHS,
  qAdjustmentSeed,
  baht,
  type AdjustmentEntry,
} from "./config";
import { buildQuarterCost, getCustomerMoqTiers } from "./store";

export function KimpackSummaryPage() {
  const [id, setId] = useState(quarterCosts[0].id);
  const qc = useMemo(() => quarterCosts.find((q) => q.id === id) ?? quarterCosts[0], [id]);

  // margin / waste seeded from the quarter, editable per MOQ tier.
  const [margin, setMargin] = useState<number[]>(qc.marginPct);
  const [waste, setWaste] = useState<number[]>(qc.wastePct);

  // overlay (BR-C2) — ICIS + ± per component, applied at a reference MOQ.
  const [refIdx, setRefIdx] = useState(qc.components.printing.length - 1);
  const [icis, setIcis] = useState(0);
  const [adj, setAdj] = useState<Record<string, number>>({});
  const [historyMap, setHistoryMap] = useState<Record<string, AdjustmentEntry[]>>(
    () => JSON.parse(JSON.stringify(qAdjustmentSeed)),
  );
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveMonth, setSaveMonth] = useState(ADJ_MONTHS[6]);
  const [saveNote, setSaveNote] = useState("");

  // Prefer real saved records over seed for this quarter (item 2).
  const real = useMemo(() => buildQuarterCost(qc.customer, qc.year, qc.quarter), [qc]);
  // item 10 — per-customer MOQ; memoised so the seed fallback object is stable.
  const src = useMemo(() => real ?? { ...qc, moqTiers: getCustomerMoqTiers(qc.customer) }, [real, qc]);
  const rows = useMemo(() => assembleQuarter(src, margin, waste), [src, margin, waste]);
  const prev = useMemo(() => {
    const pq = PREV_QUARTER[qc.quarter];
    const realPrev = pq ? buildQuarterCost(qc.customer, qc.year, pq) : null;
    return realPrev ? assembleQuarter(realPrev) : prevQuarterAssembled(qc);
  }, [qc]);
  const history = historyMap[id] ?? [];

  function selectQuarter(newId: string) {
    setId(newId);
    const next = quarterCosts.find((q) => q.id === newId) ?? quarterCosts[0];
    setMargin(next.marginPct);
    setWaste(next.wastePct);
    setRefIdx(next.components.printing.length - 1);
    const h = historyMap[newId] ?? [];
    const latest = h[h.length - 1];
    setIcis(latest?.icis ?? 0);
    setAdj(latest?.adj ? { ...latest.adj } : {});
  }

  const setAt = (arr: number[], i: number, v: string) =>
    arr.map((x, j) => (j === i ? (v === "" ? 0 : Number(v) || 0) : x));

  // ── overlay computation at the reference MOQ ──
  const base = rows[refIdx] ?? rows[rows.length - 1];
  const compAdj = (val: number, key: string, extra = 0) => val * (1 + ((adj[key] ?? 0) + extra) / 100);
  const webA = compAdj(base.web, "web", icis);
  const printA = compAdj(base.printing, "printing");
  const tubeA = compAdj(base.tube, "tube");
  const capA = compAdj(base.cap, "cap");
  const subtotalA = webA + printA + tubeA + capA;
  const priceAfter = subtotalA * (1 + base.wastePct / 100) * (1 + base.marginPct / 100);
  const priceBefore = base.beforeAdjust;
  const overlayDelta = priceBefore ? (priceAfter / priceBefore - 1) * 100 : 0;
  const dirty = icis !== 0 || Object.values(adj).some((v) => v);
  const up = overlayDelta > 0;

  function changeChips(icisVal: number, adjVal: Record<string, number>) {
    const arr: string[] = [];
    if (icisVal) arr.push(`ICIS ${icisVal > 0 ? "+" : ""}${icisVal}%`);
    for (const c of PRICE_COMPONENTS) {
      const v = adjVal[c.key];
      if (v) arr.push(`${c.label} ${v > 0 ? "+" : ""}${v}%`);
    }
    return arr;
  }
  function saveEntry() {
    const entry: AdjustmentEntry = {
      id: `e${Date.now()}`,
      month: saveMonth,
      by: "Admin User",
      icis,
      adj: { ...adj },
      note: saveNote || undefined,
    };
    setHistoryMap((m) => ({ ...m, [id]: [...(m[id] ?? []), entry] }));
    setSaveOpen(false);
    setSaveNote("");
  }
  function loadEntry(e: AdjustmentEntry) {
    setIcis(e.icis);
    setAdj({ ...e.adj });
  }
  function deleteEntry(entryId: string) {
    setHistoryMap((m) => ({ ...m, [id]: (m[id] ?? []).filter((e) => e.id !== entryId) }));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">สรุป &amp; ปรับราคา</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              ประกอบต้นทุน 4 องค์ประกอบต่อ MOQ → ราคาก่อนปรับ · เทียบ QoQ · แล้วปรับราคา (ICIS / ± รายองค์ประกอบ) เป็น overlay ไม่กระทบราคาฐาน
            </p>
          </div>
          <Select value={id} onValueChange={selectQuarter}>
            <SelectTrigger className="min-w-[280px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {quarterCosts.map((q) => (
                <SelectItem key={q.id} value={q.id}>{q.customer} · {q.year} · {q.quarter}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <span className="rounded-md bg-muted px-2 py-1 text-muted-foreground">
            ICIS Net Change (Web · baseline): {qc.webIcisPct > 0 ? "+" : ""}{qc.webIcisPct}%
          </span>
          <span className="rounded-md bg-muted px-2 py-1 text-muted-foreground">
            {prev ? "เทียบ QoQ กับไตรมาสก่อนหน้า" : "ไม่มีไตรมาสก่อนหน้าให้เทียบ"}
          </span>
        </div>
      </div>

      {/* Card 1 — cost assembly per MOQ */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-4 text-base font-medium">ต้นทุน &amp; ราคาก่อนปรับ ต่อ MOQ</h2>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[100px]">MOQ</TableHead>
                <TableHead className="text-right">ค่าพิมพ์สุทธิ</TableHead>
                <TableHead className="text-right">ค่า Web</TableHead>
                <TableHead className="text-right">ค่าทำหลอดสุทธิ</TableHead>
                <TableHead className="text-right">ค่าฝาสุทธิ</TableHead>
                <TableHead className="text-right">รวมต้นทุน</TableHead>
                <TableHead className="w-[100px]">Waste %</TableHead>
                <TableHead className="w-[100px]">กำไร %</TableHead>
                <TableHead className="text-right">ราคาก่อนปรับ</TableHead>
                <TableHead className="text-right">QoQ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => {
                const prevPrice = prev?.[i]?.beforeAdjust;
                const qoq = prevPrice && prevPrice > 0 ? (r.beforeAdjust / prevPrice - 1) * 100 : null;
                const qup = (qoq ?? 0) > 0;
                return (
                  <TableRow key={r.moq} className={i === refIdx ? "bg-muted/40" : undefined}>
                    <TableCell className="font-medium">{r.moq}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.printing)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.web)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.tube)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.cap)}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{baht(r.subtotal)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Input type="number" inputMode="decimal" className="h-8 w-16" value={waste[i] ?? 0} onChange={(e) => setWaste((a) => setAt(a, i, e.target.value))} />
                        <span className="text-xs text-muted-foreground">%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Input type="number" inputMode="decimal" className="h-8 w-16" value={margin[i] ?? 0} onChange={(e) => setMargin((a) => setAt(a, i, e.target.value))} />
                        <span className="text-xs text-muted-foreground">%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{baht(r.beforeAdjust)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {qoq == null ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <span className="inline-flex items-center justify-end gap-0.5 text-sm" style={{ color: qoq > 0 ? "var(--destructive)" : qoq < 0 ? "var(--kim-done)" : undefined }}>
                          {qoq !== 0 && (qup ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />)}
                          {qoq > 0 ? "+" : ""}{qoq.toFixed(1)}%
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          ราคาก่อนปรับ = รวมต้นทุน × (1 + Waste%) × (1 + กำไร%) · ค่า Web รวม ICIS baseline แล้ว · ต้นทุนเป็นค่า seed ประมาณการ (prototype)
        </p>
      </div>

      {/* Card 2 — price adjustment overlay (BR-C2) */}
      <div className="rounded-xl border bg-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-medium">ปรับราคา (overlay)</h2>
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">MOQ อ้างอิง</Label>
            <Select value={String(refIdx)} onValueChange={(v) => setRefIdx(Number(v))}>
              <SelectTrigger className="h-9 w-[130px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {rows.map((r, i) => <SelectItem key={r.moq} value={String(i)}>{r.moq}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ICIS % (เพิ่มบน Web)</Label>
            <Input type="number" inputMode="decimal" value={icis === 0 ? "" : icis} placeholder="0" onChange={(e) => setIcis(e.target.value === "" ? 0 : Number(e.target.value) || 0)} />
          </div>
          {PRICE_COMPONENTS.map((c) => (
            <div key={c.key} className="flex flex-col gap-1.5">
              <Label className="text-sm">{c.label} ±%</Label>
              <Input type="number" inputMode="decimal" value={adj[c.key] ? adj[c.key] : ""} placeholder="0" onChange={(e) => setAdj((a) => ({ ...a, [c.key]: e.target.value === "" ? 0 : Number(e.target.value) || 0 }))} />
            </div>
          ))}
          <div className="flex items-end">
            {dirty && (
              <Button variant="ghost" size="sm" onClick={() => { setAdj({}); setIcis(0); }}>
                <RotateCcw className="size-4" />รีเซ็ต
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/50 p-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">ราคาก่อนปรับ (MOQ {base.moq})</span>
              <span className="text-lg font-semibold tabular-nums">{baht(priceBefore)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">ราคาหลังปรับ</span>
              <span className="flex items-center gap-2 text-lg font-semibold tabular-nums" style={overlayDelta !== 0 ? { color: up ? "var(--destructive)" : "var(--kim-done)" } : undefined}>
                {baht(priceAfter)}
                {overlayDelta !== 0 && (
                  <span className="inline-flex items-center gap-0.5 text-sm">
                    {up ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
                    {up ? "+" : ""}{overlayDelta.toFixed(1)}%
                  </span>
                )}
              </span>
            </div>
          </div>
          <Button size="sm" onClick={() => setSaveOpen(true)} disabled={!dirty}>
            <Save className="size-4" />บันทึกการปรับ
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          * overlay ปรับบนต้นทุนที่ MOQ อ้างอิง แล้วบวก Waste%/กำไร% ของ MOQ นั้น — ราคาฐานไม่ถูกแก้ กด “รีเซ็ต” เพื่อกลับค่าเดิม (BR-C2)
        </p>
      </div>

      {/* Card 3 — adjustment history (BR-C5) */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-base font-medium">
          <History className="size-4" />
          ประวัติการปรับราคา
          <span className="text-sm font-normal text-muted-foreground">({history.length} รายการ)</span>
        </h2>
        {history.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            ยังไม่มีประวัติการปรับสำหรับไตรมาสนี้ — ปรับค่าแล้วกด “บันทึกการปรับ”
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[130px]">เดือน</TableHead>
                  <TableHead className="w-[130px]">โดย</TableHead>
                  <TableHead>การเปลี่ยนแปลง</TableHead>
                  <TableHead className="w-[150px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...history].reverse().map((e) => {
                  const chips = changeChips(e.icis, e.adj);
                  return (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">{e.month}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{e.by}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {chips.length === 0 ? (
                            <span className="text-sm text-muted-foreground">ไม่มีการปรับ</span>
                          ) : (
                            chips.map((c) => <span key={c} className="rounded bg-muted px-1.5 py-0.5 text-xs">{c}</span>)
                          )}
                          {e.note && <span className="text-xs text-muted-foreground">· {e.note}</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="outline" size="sm" onClick={() => loadEntry(e)}>
                            <RotateCcw className="size-3.5" />โหลด
                          </Button>
                          <Button variant="ghost" size="icon" aria-label={`ลบประวัติ ${e.month}`} onClick={() => deleteEntry(e.id)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          * ทุกการปรับถูกเก็บเป็น snapshot แยกจากราคาฐาน — กด “โหลด” เพื่อย้อนดู/นำค่ากลับมาใช้ (BR-C5)
        </p>
      </div>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>บันทึกการปรับราคา</DialogTitle>
            <DialogDescription>
              บันทึก overlay ปัจจุบันของ “{qc.customer} · {qc.year} · {qc.quarter}” เป็นประวัติ (ราคาฐานไม่ถูกแก้)
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>เดือนที่ปรับ</Label>
              <Select value={saveMonth} onValueChange={setSaveMonth}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ADJ_MONTHS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="note">หมายเหตุ (ไม่บังคับ)</Label>
              <Input id="note" value={saveNote} onChange={(e) => setSaveNote(e.target.value)} placeholder="เหตุผลการปรับ" />
            </div>
            <div className="flex flex-wrap gap-1 rounded-md bg-muted/60 p-3">
              <span className="mr-1 text-xs text-muted-foreground">จะบันทึก:</span>
              {changeChips(icis, adj).length === 0 ? (
                <span className="text-xs text-muted-foreground">ไม่มีการปรับ</span>
              ) : (
                changeChips(icis, adj).map((c) => <span key={c} className="rounded bg-background px-1.5 py-0.5 text-xs">{c}</span>)
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveOpen(false)}>ยกเลิก</Button>
            <Button onClick={saveEntry}>บันทึก</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
