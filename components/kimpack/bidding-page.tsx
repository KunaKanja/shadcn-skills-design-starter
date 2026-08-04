"use client";

import { useState, useSyncExternalStore } from "react";
import { Copy, Gavel, Pencil, RotateCcw, Save, Trash2, TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";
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
import { priceStructures, groupBase, baht } from "./config";
import {
  getBidSnapshot,
  getBidServerSnapshot,
  subscribeBid,
  saveBidScenario,
  updateBidScenario,
  deleteBidScenario,
  newBidId,
  type BidScenario,
} from "./store";

export function KimpackBiddingPage() {
  const all = useSyncExternalStore(subscribeBid, getBidSnapshot, getBidServerSnapshot);

  const [id, setId] = useState(priceStructures[0].id);
  const [label, setLabel] = useState("");
  const [totalPct, setTotalPct] = useState(0);
  const [adj, setAdj] = useState<Record<string, number>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  const struct = priceStructures.find((s) => s.id === id) ?? priceStructures[0];
  const scenarios = all.filter((s) => s.structureId === id);

  const totalBase = struct.groups.reduce((s, g) => s + groupBase(g), 0);
  // effective % on a component = overall total % + its own sub-adjustment
  const effPct = (a: Record<string, number>, tp: number, key: string) => tp + (a[key] ?? 0);
  const adjustedTotal = (a: Record<string, number>, tp: number) =>
    struct.groups.reduce((s, g) => s + groupBase(g) * (1 + effPct(a, tp, g.key) / 100), 0);

  const overallTotal = totalBase * (1 + totalPct / 100); // price after step 1 only
  const draftTotal = adjustedTotal(adj, totalPct);
  const draftDelta = totalBase ? (draftTotal / totalBase - 1) * 100 : 0;
  const overallDelta = totalPct;
  const dirty = totalPct !== 0 || Object.values(adj).some((v) => v);

  // BR-E3 — cheapest saved scenario = suggested tender price
  const bestId = scenarios.length
    ? scenarios.reduce((best, s) => (adjustedTotal(s.adj, s.totalPct ?? 0) < adjustedTotal(best.adj, best.totalPct ?? 0) ? s : best)).id
    : null;

  function reset() {
    setTotalPct(0);
    setAdj({});
    setLabel("");
    setEditingId(null);
  }
  function selectStruct(newId: string) {
    setId(newId);
    reset();
  }

  function editScenario(s: BidScenario) {
    setEditingId(s.id);
    setLabel(s.label);
    setTotalPct(s.totalPct ?? 0);
    setAdj({ ...s.adj });
  }

  function copyScenario(s: BidScenario) {
    saveBidScenario({
      id: newBidId(),
      structureId: id,
      label: `${s.label} (สำเนา)`,
      totalPct: s.totalPct ?? 0,
      adj: { ...s.adj },
      createdAt: new Date().toLocaleDateString("th-TH"),
    });
  }

  function saveScenario() {
    const base = {
      structureId: id,
      totalPct,
      adj: { ...adj },
      createdAt: new Date().toLocaleDateString("th-TH"),
    };
    if (editingId) {
      updateBidScenario({ id: editingId, label: label || `Scenario ${scenarios.length}`, ...base });
    } else {
      saveBidScenario({ id: newBidId(), label: label || `Scenario ${scenarios.length + 1}`, ...base });
    }
    reset();
  }

  return (
    <div className="flex flex-col gap-5">
      {/* header + structure select */}
      <div className="rounded-xl border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
              <Gavel className="size-5" />
              ประมูล / Tender
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              กรอก % ปรับราคารวมก่อน แล้วค่อยปรับส่วนย่อยเพิ่มรายองค์ประกอบ — เก็บได้หลาย scenario เทียบข้างกัน โดยไม่กระทบราคาฐาน (BR-E1/E2/E3)
            </p>
          </div>
          <Select value={id} onValueChange={selectStruct}>
            <SelectTrigger className="min-w-[240px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {priceStructures.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-4 inline-flex flex-col gap-1 rounded-lg border bg-muted/60 p-4">
          <span className="text-sm text-muted-foreground">ราคาฐานรวม (L1)</span>
          <span className="text-2xl font-semibold tabular-nums">{baht(totalBase)}</span>
          <span className="text-xs text-muted-foreground">ต่อชิ้น · ไม่ถูกแก้จากการประมูล (BRU-8)</span>
        </div>
      </div>

      {/* new scenario builder */}
      <div className="rounded-xl border bg-card p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bid-label" className="text-sm">ชื่อ scenario</Label>
            <Input
              id="bid-label"
              className="min-w-[240px]"
              placeholder="เช่น ประมูลรอบ 1 (ตัด margin)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            {editingId && <span className="text-xs text-muted-foreground">กำลังแก้ไข scenario</span>}
            {(dirty || editingId) && (
              <Button variant="ghost" size="sm" onClick={reset}>
                <RotateCcw className="size-4" />
                {editingId ? "ยกเลิก" : "ล้าง"}
              </Button>
            )}
            <Button size="sm" onClick={saveScenario} disabled={!dirty}>
              <Save className="size-4" />
              {editingId ? "อัปเดต scenario" : "บันทึก scenario"}
            </Button>
          </div>
        </div>

        {/* Step 1 — adjust the whole price first */}
        <div className="mb-5 rounded-lg border bg-muted/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bid-total" className="text-sm font-medium">1) ปรับราคารวม (± %)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="bid-total"
                  type="number"
                  inputMode="decimal"
                  className="h-9 w-28"
                  placeholder="0"
                  value={totalPct ? totalPct : ""}
                  onChange={(e) => setTotalPct(e.target.value === "" ? 0 : Number(e.target.value) || 0)}
                />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
              <span className="text-xs text-muted-foreground">ใช้กับทุกองค์ประกอบเป็นฐาน แล้วปรับส่วนย่อยเพิ่มได้ด้านล่าง</span>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-xs text-muted-foreground">ราคารวมหลังปรับ (เฉพาะราคารวม)</span>
              <span
                className="text-xl font-semibold tabular-nums"
                style={overallDelta !== 0 ? { color: overallDelta > 0 ? "var(--destructive)" : "var(--kim-done)" } : undefined}
              >
                {baht(overallTotal)}
              </span>
              <span className="text-xs text-muted-foreground">
                จากฐาน {baht(totalBase)}{overallDelta !== 0 ? ` · ${overallDelta > 0 ? "+" : ""}${overallDelta}%` : ""}
              </span>
            </div>
          </div>
        </div>

        <p className="mb-2 text-sm font-medium">2) ปรับส่วนย่อย (เพิ่ม/ลด รายองค์ประกอบ)</p>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[180px]">องค์ประกอบ</TableHead>
                <TableHead className="text-right">ราคาฐาน (฿/ชิ้น)</TableHead>
                <TableHead className="w-[150px]">ปรับส่วนย่อย ± %</TableHead>
                <TableHead className="text-right">% รวมสุทธิ</TableHead>
                <TableHead className="text-right">ราคาประมูล (฿/ชิ้น)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {struct.groups.map((g) => {
                const base = groupBase(g);
                const eff = effPct(adj, totalPct, g.key);
                const val = base * (1 + eff / 100);
                const changed = Math.abs(val - base) > 0.001;
                return (
                  <TableRow key={g.key}>
                    <TableCell className="font-medium">{g.label}</TableCell>
                    <TableCell className="text-right tabular-nums">{baht(base)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          inputMode="decimal"
                          className="h-8 w-20"
                          placeholder="0"
                          value={adj[g.key] ? adj[g.key] : ""}
                          onChange={(e) =>
                            setAdj((a) => ({ ...a, [g.key]: e.target.value === "" ? 0 : Number(e.target.value) || 0 }))
                          }
                        />
                        <span className="text-xs text-muted-foreground">%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {eff !== 0 ? `${eff > 0 ? "+" : ""}${eff}%` : "–"}
                    </TableCell>
                    <TableCell
                      className="text-right font-medium tabular-nums"
                      style={changed ? { color: val > base ? "var(--destructive)" : "var(--kim-done)" } : undefined}
                    >
                      {baht(val)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">ราคาประมูลรวม</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{baht(totalBase)}</TableCell>
                <TableCell />
                <TableCell className="text-right text-sm text-muted-foreground">
                  {draftDelta !== 0 && (
                    <span className="inline-flex items-center gap-0.5">
                      {draftDelta > 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                      {draftDelta > 0 ? "+" : ""}{draftDelta.toFixed(1)}%
                    </span>
                  )}
                </TableCell>
                <TableCell
                  className="text-right font-semibold tabular-nums"
                  style={draftDelta !== 0 ? { color: draftDelta > 0 ? "var(--destructive)" : "var(--kim-done)" } : undefined}
                >
                  {baht(draftTotal)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          * scenario ถูกเก็บแยกเป็น record ของตัวเอง ไม่ทับราคาฐานของโครงสร้างนี้ (BR-E2 / BRU-8)
        </p>
      </div>

      {/* BR-E3 — side-by-side comparison of saved scenarios */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-1 text-base font-medium">เทียบ scenario ({scenarios.length})</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          เทียบราคาประมูลข้างกันเพื่อเลือกราคาที่เหมาะสม — scenario ราคาต่ำสุดถูกไฮไลต์เป็นตัวเลือกแนะนำ
          {scenarios.length < 3 && " · แนะนำอย่างน้อย 3 scenario"}
        </p>
        {scenarios.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            ยังไม่มี scenario สำหรับโครงสร้างนี้ — กรอก % ราคารวมและส่วนย่อยด้านบนแล้วกด “บันทึก scenario”
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">องค์ประกอบ</TableHead>
                  <TableHead className="text-right">ฐาน</TableHead>
                  {scenarios.map((s) => (
                    <TableHead
                      key={s.id}
                      className={cn("text-right", s.id === bestId && "text-foreground")}
                      style={s.id === bestId ? { color: "var(--kim-done)" } : undefined}
                    >
                      <div className="flex items-center justify-end gap-1">
                        {s.label}
                        {s.id === bestId && <span className="rounded bg-muted px-1 text-[10px]">แนะนำ</span>}
                        <Button variant="ghost" size="icon" className="size-6" aria-label={`แก้ไข ${s.label}`} onClick={() => editScenario(s)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-6" aria-label={`คัดลอก ${s.label}`} onClick={() => copyScenario(s)}>
                          <Copy className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-6" aria-label={`ลบ ${s.label}`} onClick={() => deleteBidScenario(s.id)}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="text-sm text-muted-foreground">ปรับราคารวม</TableCell>
                  <TableCell className="text-right text-muted-foreground">–</TableCell>
                  {scenarios.map((s) => (
                    <TableCell key={s.id} className="text-right tabular-nums text-muted-foreground">
                      {(s.totalPct ?? 0) !== 0 ? `${(s.totalPct ?? 0) > 0 ? "+" : ""}${s.totalPct}%` : "–"}
                    </TableCell>
                  ))}
                </TableRow>
                {struct.groups.map((g) => {
                  const base = groupBase(g);
                  return (
                    <TableRow key={g.key}>
                      <TableCell className="font-medium">{g.label}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">{baht(base)}</TableCell>
                      {scenarios.map((s) => {
                        const pct = effPct(s.adj, s.totalPct ?? 0, g.key);
                        const val = base * (1 + pct / 100);
                        return (
                          <TableCell key={s.id} className="text-right tabular-nums">
                            {baht(val)}
                            {pct !== 0 && (
                              <span className="ml-1 text-[11px] text-muted-foreground">({pct > 0 ? "+" : ""}{pct}%)</span>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="font-semibold">รวม</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{baht(totalBase)}</TableCell>
                  {scenarios.map((s) => {
                    const tot = adjustedTotal(s.adj, s.totalPct ?? 0);
                    const d = totalBase ? (tot / totalBase - 1) * 100 : 0;
                    return (
                      <TableCell
                        key={s.id}
                        className="text-right font-semibold tabular-nums"
                        style={s.id === bestId ? { color: "var(--kim-done)" } : undefined}
                      >
                        {baht(tot)}
                        <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                          ({d > 0 ? "+" : ""}{d.toFixed(1)}%)
                        </span>
                      </TableCell>
                    );
                  })}
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
