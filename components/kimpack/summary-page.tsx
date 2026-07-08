"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, History, RotateCcw, Save, TrendingDown, TrendingUp, Trash2 } from "lucide-react";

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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  priceStructures,
  groupBase,
  baht,
  adjustmentHistorySeed,
  ADJ_MONTHS,
  type AdjustmentEntry,
} from "./config";

export function KimpackSummaryPage() {
  const seed0 = adjustmentHistorySeed[priceStructures[0].id] ?? [];
  const latest0 = seed0[seed0.length - 1];
  const [id, setId] = useState(priceStructures[0].id);
  const [adj, setAdj] = useState<Record<string, number>>(latest0?.adj ? { ...latest0.adj } : {});
  const [icis, setIcis] = useState(latest0?.icis ?? 0);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["web"]));
  const [historyMap, setHistoryMap] = useState<Record<string, AdjustmentEntry[]>>(
    () => JSON.parse(JSON.stringify(adjustmentHistorySeed)),
  );
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveMonth, setSaveMonth] = useState(ADJ_MONTHS[5]);
  const [saveNote, setSaveNote] = useState("");

  const struct = useMemo(
    () => priceStructures.find((s) => s.id === id) ?? priceStructures[0],
    [id],
  );
  const history = historyMap[id] ?? [];

  // switch structure → load its latest saved overlay (done in the handler, not an effect)
  function selectStructure(newId: string) {
    setId(newId);
    const h = historyMap[newId] ?? [];
    const latest = h[h.length - 1];
    setIcis(latest?.icis ?? 0);
    setAdj(latest?.adj ? { ...latest.adj } : {});
  }

  const totalBase = struct.groups.reduce((s, g) => s + groupBase(g), 0);
  const pctOf = (key: string, driven: boolean | undefined, icisVal: number, adjVal: Record<string, number>) =>
    (driven ? icisVal : 0) + (adjVal[key] ?? 0);
  const totalWith = (icisVal: number, adjVal: Record<string, number>) =>
    struct.groups.reduce((s, g) => s + groupBase(g) * (1 + pctOf(g.key, g.icisDriven, icisVal, adjVal) / 100), 0);

  const computed = struct.groups.map((g) => {
    const base = groupBase(g);
    const pct = pctOf(g.key, g.icisDriven, icis, adj);
    return { g, base, pct, adjusted: base * (1 + pct / 100) };
  });
  const totalAdj = totalWith(icis, adj);
  const deltaPct = totalBase ? (totalAdj / totalBase - 1) * 100 : 0;
  const dirty = icis !== 0 || Object.values(adj).some((v) => v);

  function toggle(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function changeChips(icisVal: number, adjVal: Record<string, number>) {
    const arr: string[] = [];
    if (icisVal) arr.push(`ICIS ${icisVal > 0 ? "+" : ""}${icisVal}%`);
    for (const g of struct.groups) {
      const v = adjVal[g.key];
      if (v) arr.push(`${g.label} ${v > 0 ? "+" : ""}${v}%`);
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

  const Up = deltaPct > 0;
  const deltaColor = deltaPct > 0 ? "var(--destructive)" : deltaPct < 0 ? "var(--kim-done)" : undefined;

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">สรุป & ปรับราคา</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              ราคาต่อชิ้น แยก L1 (รวม) · L2 (องค์ประกอบ) · L3 (รายละเอียด) — ปรับ ICIS / ± % เป็น overlay ไม่กระทบราคาฐาน
            </p>
          </div>
          <Select value={id} onValueChange={selectStructure}>
            <SelectTrigger className="min-w-[240px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {priceStructures.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1 rounded-lg border bg-muted/60 p-4">
            <span className="text-sm text-muted-foreground">ราคาฐานรวม (L1)</span>
            <span className="text-3xl font-semibold tabular-nums">{baht(totalBase)}</span>
            <span className="text-xs text-muted-foreground">ต่อชิ้น</span>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border bg-muted/60 p-4">
            <span className="text-sm text-muted-foreground">ราคาหลังปรับ (L1)</span>
            <span className="flex items-center gap-2 text-3xl font-semibold tabular-nums" style={deltaColor ? { color: deltaColor } : undefined}>
              {baht(totalAdj)}
              {deltaPct !== 0 && (
                <span className="inline-flex items-center gap-0.5 text-sm">
                  {Up ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
                  {Up ? "+" : ""}
                  {deltaPct.toFixed(1)}%
                </span>
              )}
            </span>
            <span className="text-xs text-muted-foreground">ต่อชิ้น · เทียบราคาฐาน</span>
          </div>
          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/60 p-4">
            <Label htmlFor="icis" className="text-sm text-muted-foreground">
              ICIS Net Change % (ไตรมาสนี้ · ใช้กับ Web)
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="icis"
                type="number"
                inputMode="decimal"
                value={icis === 0 ? "" : icis}
                placeholder="0"
                onChange={(e) => setIcis(e.target.value === "" ? 0 : Number(e.target.value) || 0)}
                className="h-9 w-28"
              />
              <span className="text-sm text-muted-foreground">%</span>
              {dirty && (
                <Button variant="ghost" size="sm" className="ml-auto" onClick={() => { setAdj({}); setIcis(0); }}>
                  <RotateCcw className="size-4" />
                  รีเซ็ต
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-medium">รายละเอียดราคา (L1 / L2 / L3)</h2>
          <Button size="sm" onClick={() => setSaveOpen(true)} disabled={!dirty}>
            <Save className="size-4" />
            บันทึกการปรับ
          </Button>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[220px]">องค์ประกอบ</TableHead>
                <TableHead className="text-right">ราคาฐาน (฿/ชิ้น)</TableHead>
                <TableHead className="w-[160px]">ปรับเอง ± %</TableHead>
                <TableHead className="w-[90px] text-right">ICIS</TableHead>
                <TableHead className="text-right">ราคาหลังปรับ (฿/ชิ้น)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {computed.map(({ g, base, pct, adjusted }) => {
                const isOpen = expanded.has(g.key);
                const changed = Math.abs(adjusted - base) > 0.001;
                return (
                  <Fragment key={g.key}>
                    <TableRow>
                      <TableCell className="font-medium">
                        <button
                          type="button"
                          onClick={() => toggle(g.key)}
                          className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          aria-expanded={isOpen}
                          aria-label={`${isOpen ? "ซ่อน" : "ดู"}รายละเอียด ${g.label}`}
                        >
                          {isOpen ? <ChevronDown className="size-4 text-muted-foreground" /> : <ChevronRight className="size-4 text-muted-foreground" />}
                          {g.label}
                          {g.icisDriven && (
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">ICIS</span>
                          )}
                        </button>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{baht(base)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            inputMode="decimal"
                            value={adj[g.key] ? adj[g.key] : ""}
                            placeholder="0"
                            onChange={(e) =>
                              setAdj((a) => ({ ...a, [g.key]: e.target.value === "" ? 0 : Number(e.target.value) || 0 }))
                            }
                            className="h-8 w-20"
                          />
                          <span className="text-xs text-muted-foreground">%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {g.icisDriven ? `${icis || 0}%` : "–"}
                      </TableCell>
                      <TableCell
                        className="text-right font-medium tabular-nums"
                        style={changed ? { color: adjusted > base ? "var(--destructive)" : "var(--kim-done)" } : undefined}
                      >
                        {baht(adjusted)}
                      </TableCell>
                    </TableRow>
                    {isOpen &&
                      g.children.map((c) => (
                        <TableRow key={c.label} className="hover:bg-transparent">
                          <TableCell className="pl-10 text-sm text-muted-foreground">{c.label}</TableCell>
                          <TableCell className="text-right text-sm tabular-nums text-muted-foreground">{baht(c.base)}</TableCell>
                          <TableCell className="text-muted-foreground">—</TableCell>
                          <TableCell className="text-right text-muted-foreground">—</TableCell>
                          <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                            {baht(c.base * (1 + pct / 100))}
                          </TableCell>
                        </TableRow>
                      ))}
                  </Fragment>
                );
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">รวม (L1)</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{baht(totalBase)}</TableCell>
                <TableCell />
                <TableCell />
                <TableCell className="text-right font-semibold tabular-nums" style={deltaColor ? { color: deltaColor } : undefined}>
                  {baht(totalAdj)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          * การปรับ ICIS / ± % เป็น overlay — ราคาฐานไม่ถูกแก้ กด “รีเซ็ต” เพื่อกลับค่าเดิมได้ทุกเมื่อ (BR-C2 / BRU-7)
        </p>
      </div>

      {/* BR-C5 — adjustment history */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-base font-medium">
          <History className="size-4" />
          ประวัติการปรับราคา
          <span className="text-sm font-normal text-muted-foreground">({history.length} รายการ)</span>
        </h2>
        {history.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            ยังไม่มีประวัติการปรับสำหรับโครงสร้างนี้ — ปรับค่าแล้วกด “บันทึกการปรับ”
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">เดือน</TableHead>
                  <TableHead className="w-[130px]">โดย</TableHead>
                  <TableHead>การเปลี่ยนแปลง</TableHead>
                  <TableHead className="text-right">ผลรวม</TableHead>
                  <TableHead className="w-[140px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...history].reverse().map((e) => {
                  const eff = totalBase ? (totalWith(e.icis, e.adj) / totalBase - 1) * 100 : 0;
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
                            chips.map((c) => (
                              <span key={c} className="rounded bg-muted px-1.5 py-0.5 text-xs">
                                {c}
                              </span>
                            ))
                          )}
                          {e.note && <span className="text-xs text-muted-foreground">· {e.note}</span>}
                        </div>
                      </TableCell>
                      <TableCell
                        className="text-right font-medium tabular-nums"
                        style={eff !== 0 ? { color: eff > 0 ? "var(--destructive)" : "var(--kim-done)" } : undefined}
                      >
                        {eff > 0 ? "+" : ""}
                        {eff.toFixed(1)}%
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="outline" size="sm" onClick={() => loadEntry(e)}>
                            <RotateCcw className="size-3.5" />
                            โหลด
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
              บันทึก overlay ปัจจุบันของ “{struct.label}” เป็นประวัติ (ราคาฐานไม่ถูกแก้)
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>เดือนที่ปรับ</Label>
              <Select value={saveMonth} onValueChange={setSaveMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ADJ_MONTHS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="note">หมายเหตุ (ไม่บังคับ)</Label>
              <Input id="note" value={saveNote} onChange={(e) => setSaveNote(e.target.value)} placeholder="เหตุผลการปรับ" />
            </div>
            <div className="flex flex-wrap gap-1 rounded-md bg-muted/60 p-3">
              <span className="mr-1 text-xs text-muted-foreground">จะบันทึก:</span>
              {changeChips(icis, adj).map((c) => (
                <span key={c} className="rounded bg-background px-1.5 py-0.5 text-xs">
                  {c}
                </span>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveOpen(false)}>
              ยกเลิก
            </Button>
            <Button onClick={saveEntry}>บันทึก</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
