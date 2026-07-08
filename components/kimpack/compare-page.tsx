"use client";

import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight, Filter } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { COMPARE_STORES, COMPARE_MODULES, baht, type CmpField, type CmpPart } from "./config";

const SAME = "var(--kim-done)"; // เท่ากันทุกร้าน — เขียว
const DIFF = "var(--destructive)"; // ต่างกัน — แดง

const numsEqual = (v: number[]) => v.length > 1 && new Set(v.map((n) => n.toFixed(2))).size === 1;
const strsEqual = (v: string[]) => v.length > 1 && new Set(v).size === 1;

function StatusBadge({ equal }: { equal: boolean }) {
  return (
    <Badge variant="outline" style={{ color: equal ? SAME : DIFF, borderColor: equal ? SAME : DIFF }}>
      {equal ? "เท่ากัน" : "ต่างกัน"}
    </Badge>
  );
}

export function KimpackComparePage() {
  const [selected, setSelected] = useState<string[]>(COMPARE_STORES.map((s) => s.key));
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [onlyDiff, setOnlyDiff] = useState(false);
  const stores = COMPARE_STORES.filter((s) => selected.includes(s.key));
  const keys = stores.map((s) => s.key);

  function toggleStore(key: string) {
    setSelected((prev) => {
      if (prev.includes(key)) return prev.length <= 2 ? prev : prev.filter((s) => s !== key);
      return COMPARE_STORES.filter((s) => [...prev, key].includes(s.key)).map((s) => s.key);
    });
  }
  function togglePart(key: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const fieldDiffers = (f: CmpField) => !strsEqual(keys.map((k) => f.values[k] ?? "-"));
  const partDiffers = (p: CmpPart) =>
    !numsEqual(keys.map((k) => p.price[k] ?? 0)) || p.fields.some(fieldDiffers);

  const subtotal = (k: string, parts: CmpPart[]) => parts.reduce((s, p) => s + (p.price[k] ?? 0), 0);
  const grand = (k: string) => COMPARE_MODULES.reduce((s, m) => s + subtotal(k, m.parts), 0);
  const grandEqual = numsEqual(keys.map(grand));

  const modules = COMPARE_MODULES.map((m) => ({
    module: m.module,
    allParts: m.parts,
    visibleParts: onlyDiff ? m.parts.filter(partDiffers) : m.parts,
  })).filter((m) => !onlyDiff || m.visibleParts.length > 0);

  const allPartKeys = COMPARE_MODULES.flatMap((m) => m.parts.map((p) => p.key));
  const allOpen = open.size === allPartKeys.length;
  const colSpan = stores.length + 2;

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-semibold tracking-tight">เทียบราคา (ร้านต่อร้าน)</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          เทียบราคา + ทุก field ที่กรอกของแต่ละร้าน (ไม่กรอก = &ldquo;-&rdquo;) · เท่ากัน = เขียว · ต่างกัน = แดง (BR-C4)
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">เลือกร้าน:</span>
          {COMPARE_STORES.map((s) => {
            const on = selected.includes(s.key);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleStore(s.key)}
                aria-pressed={on}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm transition-colors",
                  on ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted",
                )}
              >
                {s.store}
              </button>
            );
          })}
          <div className="ml-auto flex gap-2">
            <Button variant={onlyDiff ? "default" : "outline"} size="sm" onClick={() => setOnlyDiff((v) => !v)} aria-pressed={onlyDiff}>
              <Filter className="size-4" />
              แสดงเฉพาะที่ต่างกัน
            </Button>
            {!onlyDiff && (
              <Button variant="outline" size="sm" onClick={() => setOpen(allOpen ? new Set() : new Set(allPartKeys))}>
                {allOpen ? "ยุบทั้งหมด" : "ขยายทั้งหมด"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px]">องค์ประกอบ</TableHead>
                {stores.map((s) => (
                  <TableHead key={s.key} className="text-right">
                    {s.store}
                    <span className="block text-xs font-normal text-muted-foreground">{s.type}</span>
                  </TableHead>
                ))}
                <TableHead className="w-[110px] text-center">สถานะ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {modules.length === 0 && (
                <TableRow>
                  <TableCell colSpan={colSpan} className="h-24 text-center text-muted-foreground" style={{ color: SAME }}>
                    ✓ ทุก field เท่ากันทุกร้านที่เลือก
                  </TableCell>
                </TableRow>
              )}
              {modules.map((m) => {
                const subs = keys.map((k) => subtotal(k, m.allParts));
                const subEqual = numsEqual(subs);
                return (
                  <Fragment key={m.module}>
                    <TableRow className="bg-muted/40">
                      <TableCell className="font-semibold">{m.module}</TableCell>
                      {subs.map((v, i) => (
                        <TableCell key={i} className="text-right font-semibold tabular-nums" style={{ color: subEqual ? SAME : DIFF }}>
                          {baht(v)}
                        </TableCell>
                      ))}
                      <TableCell className="text-center">
                        <StatusBadge equal={subEqual} />
                      </TableCell>
                    </TableRow>

                    {m.visibleParts.map((p) => {
                      const prices = keys.map((k) => p.price[k] ?? 0);
                      const eq = numsEqual(prices);
                      const isOpen = open.has(p.key);
                      const fieldsToShow = onlyDiff ? p.fields.filter(fieldDiffers) : isOpen ? p.fields : [];
                      return (
                        <Fragment key={p.key}>
                          <TableRow>
                            <TableCell>
                              {onlyDiff ? (
                                <div className="flex items-center gap-2 pl-4">
                                  <span className="size-4" />
                                  <span>
                                    {p.label}
                                    <span className="block text-xs text-muted-foreground">{p.spec}</span>
                                  </span>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => togglePart(p.key)}
                                  className="flex items-center gap-2 rounded-md pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  aria-expanded={isOpen}
                                  aria-label={`${isOpen ? "ยุบ" : "ขยาย"} ${p.label}`}
                                >
                                  {isOpen ? <ChevronDown className="size-4 text-muted-foreground" /> : <ChevronRight className="size-4 text-muted-foreground" />}
                                  <span>
                                    {p.label}
                                    <span className="block text-xs text-muted-foreground">{p.spec}</span>
                                  </span>
                                </button>
                              )}
                            </TableCell>
                            {prices.map((v, i) => (
                              <TableCell key={i} className="text-right font-medium tabular-nums" style={{ color: eq ? SAME : DIFF }}>
                                {baht(v)}
                              </TableCell>
                            ))}
                            <TableCell className="text-center">
                              <StatusBadge equal={eq} />
                            </TableCell>
                          </TableRow>

                          {fieldsToShow.map((f) => {
                            const vals = keys.map((k) => f.values[k] ?? "-");
                            const feq = strsEqual(vals);
                            return (
                              <TableRow key={f.label} className="hover:bg-transparent">
                                <TableCell className="py-1.5 pl-14 text-xs text-muted-foreground">{f.label}</TableCell>
                                {vals.map((val, i) => (
                                  <TableCell key={i} className="py-1.5 text-right text-xs tabular-nums" style={{ color: feq ? SAME : DIFF }}>
                                    {val}
                                  </TableCell>
                                ))}
                                <TableCell className="py-1.5 text-center">
                                  <span className="inline-block size-2 rounded-full" style={{ backgroundColor: feq ? SAME : DIFF }} title={feq ? "เท่ากัน" : "ต่างกัน"} />
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </Fragment>
                      );
                    })}
                  </Fragment>
                );
              })}

              <TableRow className="border-t-2">
                <TableCell className="font-semibold">ราคารวม (L1)</TableCell>
                {keys.map((k) => (
                  <TableCell key={k} className="text-right text-base font-semibold tabular-nums" style={{ color: grandEqual ? SAME : DIFF }}>
                    {baht(grand(k))}
                  </TableCell>
                ))}
                <TableCell className="text-center">
                  <StatusBadge equal={grandEqual} />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: SAME }} />
            เท่ากันทุกร้าน
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: DIFF }} />
            ต่างกัน
          </span>
          {onlyDiff && <span>· กำลังแสดงเฉพาะส่วนที่ต่างกัน</span>}
        </div>
      </div>
    </div>
  );
}
