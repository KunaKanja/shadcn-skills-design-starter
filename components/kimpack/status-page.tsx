"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, ChevronRight, Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { STRUCTURES, QUARTERS, dealerStatus } from "./config";

const YEAR = "2026";
const TOTAL_PARTS = STRUCTURES.reduce((s, x) => s + x.parts.length, 0);

function colorFor(pct: number) {
  if (pct === 100) return "var(--kim-done)";
  if (pct > 0) return "var(--kim-partial)";
  return "var(--muted-foreground)";
}

function Bar({ pct, className }: { pct: number; className?: string }) {
  return (
    <div className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)}>
      <div
        className="h-full rounded-full"
        style={{ width: `${pct}%`, backgroundColor: pct === 0 ? "transparent" : colorFor(pct) }}
      />
    </div>
  );
}

function Tile({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-muted/60 p-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-3xl font-semibold tabular-nums" style={color ? { color } : undefined}>
        {value}
      </span>
    </div>
  );
}

export function KimpackStatusPage() {
  const [quarter, setQuarter] = useState("Q1");
  const [pending, setPending] = useState<{ customer: string; index: number } | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const rows = useMemo(
    () =>
      dealerStatus.map((d) => {
        const q = d.quarters[quarter] ?? {};
        const perStruct = STRUCTURES.map((s) => {
          const count = q[s.key] ?? 0;
          const total = s.parts.length;
          return { ...s, count, total, pct: Math.round((count / total) * 100) };
        });
        const done = perStruct.reduce((a, s) => a + s.count, 0);
        return { ...d, perStruct, done, overallPct: Math.round((done / TOTAL_PARTS) * 100) };
      }),
    [quarter],
  );

  const total = rows.length;
  const complete = rows.filter((r) => r.done === TOTAL_PARTS).length;
  const notStarted = rows.filter((r) => r.done === 0).length;
  const avg = total ? Math.round(rows.reduce((a, r) => a + r.overallPct, 0) / total) : 0;

  const ctx = (customer: string) =>
    `customer=${encodeURIComponent(customer)}&year=${YEAR}&quarter=${quarter}`;

  function toggle(customer: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(customer)) next.delete(customer);
      else next.add(customer);
      return next;
    });
  }

  const pendingStruct = pending ? STRUCTURES[pending.index] : null;

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            สถานะการตั้งค่าข้อมูลรายร้านค้า
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            ความคืบหน้าแต่ละโครงสร้าง (แยกส่วนย่อย) · กดที่ช่องเพื่อไปยังหน้าที่เกี่ยวข้อง · กดลูกศรเพื่อดูรายละเอียด · ปี {YEAR} · ไตรมาส {quarter}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-9 items-center rounded-md border bg-background px-3 text-sm text-muted-foreground">
            ปี {YEAR}
          </div>
          <Select value={quarter} onValueChange={setQuarter}>
            <SelectTrigger className="min-w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {QUARTERS.map((q) => (
                <SelectItem key={q} value={q}>
                  {q}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label="ร้านค้าทั้งหมด" value={total} />
        <Tile label="ความคืบหน้าเฉลี่ย" value={`${avg}%`} color={colorFor(avg)} />
        <Tile label="เสร็จสมบูรณ์" value={complete} color="var(--kim-done)" />
        <Tile label="ยังไม่เริ่ม" value={notStarted} />
      </div>

      <div className="mt-5 overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[200px]">ร้านค้า</TableHead>
              {STRUCTURES.map((s) => (
                <TableHead key={s.key} className="text-center">
                  {s.label}
                </TableHead>
              ))}
              <TableHead className="min-w-[140px]">ความคืบหน้ารวม</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const isOpen = expanded.has(r.customer);
              return (
                <Fragment key={r.customer}>
                  <TableRow>
                    <TableCell className="font-medium">
                      <button
                        type="button"
                        onClick={() => toggle(r.customer)}
                        className="flex items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-expanded={isOpen}
                        aria-label={`${isOpen ? "ซ่อน" : "ดู"}รายละเอียดของ ${r.customer}`}
                      >
                        {isOpen ? (
                          <ChevronDown className="size-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="size-4 text-muted-foreground" />
                        )}
                        <span>
                          {r.customer}
                          <span className="block text-xs font-normal text-muted-foreground">
                            {r.type}
                          </span>
                        </span>
                      </button>
                    </TableCell>

                    {r.perStruct.map((s, i) => {
                      const inner = (
                        <span className="flex w-full flex-col items-center gap-1">
                          <span
                            className="text-sm font-semibold tabular-nums"
                            style={{ color: colorFor(s.pct) }}
                          >
                            {s.pct}%
                          </span>
                          <Bar pct={s.pct} className="w-16" />
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            {s.count}/{s.total}
                          </span>
                        </span>
                      );
                      return (
                        <TableCell key={s.key} className="text-center">
                          {s.count > 0 ? (
                            <Link
                              href={`/kimpack/${s.key}?${ctx(r.customer)}`}
                              className="inline-flex rounded-md p-1.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                              aria-label={`ดู ${s.label} ของ ${r.customer} — ${s.pct}%`}
                              title={`${s.label} ${s.pct}% — กดเพื่อดู/แก้ไข`}
                            >
                              {inner}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPending({ customer: r.customer, index: i })}
                              className="inline-flex rounded-md p-1.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                              aria-label={`สร้าง ${s.label} ของ ${r.customer}`}
                              title={`ยังไม่ตั้งค่า — กดเพื่อสร้าง`}
                            >
                              {inner}
                            </button>
                          )}
                        </TableCell>
                      );
                    })}

                    <TableCell>
                      <div className="flex min-w-[120px] flex-col gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold tabular-nums" style={{ color: colorFor(r.overallPct) }}>
                            {r.overallPct}%
                          </span>
                          <span className="text-muted-foreground tabular-nums">
                            {r.done}/{TOTAL_PARTS}
                          </span>
                        </div>
                        <Bar pct={r.overallPct} />
                      </div>
                    </TableCell>
                  </TableRow>

                  {isOpen && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={STRUCTURES.length + 2} className="bg-muted/30">
                        <div className="grid grid-cols-1 gap-3 p-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                          {r.perStruct.map((s) => (
                            <div key={s.key} className="rounded-lg border bg-card p-3">
                              <div className="mb-2 flex items-center justify-between gap-2">
                                <span className="text-sm font-medium">{s.label}</span>
                                <span
                                  className="text-xs font-semibold tabular-nums"
                                  style={{ color: colorFor(s.pct) }}
                                >
                                  {s.pct}%
                                </span>
                              </div>
                              <Bar pct={s.pct} />
                              <ul className="mt-3 flex flex-col gap-1.5">
                                {s.parts.map((p, idx) => {
                                  const ok = idx < s.count;
                                  return (
                                    <li key={p} className="flex items-center gap-1.5 text-xs">
                                      {ok ? (
                                        <CheckCircle2
                                          className="size-3.5 shrink-0"
                                          style={{ color: "var(--kim-done)" }}
                                          role="img"
                                          aria-hidden
                                        />
                                      ) : (
                                        <Circle
                                          className="size-3.5 shrink-0 text-muted-foreground/40"
                                          role="img"
                                          aria-hidden
                                        />
                                      )}
                                      <span className={cn(!ok && "text-muted-foreground")}>{p}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: "var(--kim-done)" }} />
          เสร็จสมบูรณ์ (100%)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: "var(--kim-partial)" }} />
          กำลังดำเนินการ
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full bg-muted-foreground/40" />
          ยังไม่เริ่ม — กดที่ช่องเพื่อสร้าง
        </span>
      </div>

      <Dialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยังไม่มีข้อมูล{pendingStruct?.label}</DialogTitle>
            <DialogDescription>
              ร้าน “{pending?.customer}” ยังไม่ได้ตั้งค่า{pendingStruct?.label} สำหรับ ปี {YEAR} · {quarter} — ต้องการสร้างตอนนี้เลยไหม? (ระบบจะล็อกลูกค้า ปี และไตรมาสให้อัตโนมัติ)
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)}>
              ยกเลิก
            </Button>
            {pending && pendingStruct && (
              <Button asChild>
                <Link href={`/kimpack/${pendingStruct.key}/new?${ctx(pending.customer)}`}>
                  สร้าง{pendingStruct.label}
                </Link>
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
