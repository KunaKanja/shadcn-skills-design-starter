"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Printer } from "lucide-react";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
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
import type { ListConfig, Row } from "./config";
import { RowMenu } from "./row-menu";

const ALL = "__all__";

// Build query params for edit/copy from every column value on the row, plus the
// row index — so dedicated forms (incl. the generic settings form) can prefill
// any field and update the exact row in place.
function rowParams(cols: { key: string }[], r: Row, idx: number, mode: "edit" | "copy"): string {
  const p = new URLSearchParams({ [mode]: "1", idx: String(idx) });
  for (const c of cols) p.set(c.key, String(r[c.key] ?? ""));
  // legacy keys some forms read directly
  for (const k of ["name", "customer", "type", "year", "quarter", "volume"]) {
    if (r[k] != null && !p.has(k)) p.set(k, String(r[k]));
  }
  // store-backed rows carry a record id → forms restore the full draft by id
  if (r._recId != null) p.set("id", String(r._recId));
  return p.toString();
}

export function KimpackListPage({
  config,
  liveRows,
  onDelete,
  detail,
}: {
  config: ListConfig;
  // array (settings) or per-tab resolver (structure lists); overrides config.rows + enables real delete
  liveRows?: Row[] | ((tab: number) => Row[]);
  onDelete?: (idx: number, tab: number) => void;
  detail?: (row: Row) => ReactNode; // when provided, clicking the name cell opens a read-only modal
}) {
  // BR-G2: context (client/year/quarter) arrives via query — read client-side
  // (server-side searchParams is disallowed under `output: export`).
  const sp = useSearchParams();
  const initialFilters = useMemo(() => {
    const o: Record<string, string> = {};
    for (const k of ["customer", "year", "quarter"]) {
      const v = sp.get(k);
      if (v) o[k] = v;
    }
    return o;
  }, [sp]);

  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState<Record<string, string>>(initialFilters);
  const [detailRow, setDetailRow] = useState<Row | null>(null);
  // Prototype delete — mock rows aren't persisted, so removal hides the row in-session.
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());

  // active-tab overrides (e.g. tube "การตั้ง Add-on" has its own CTA + columns)
  const view = config.tabViews?.[tab] ?? {};
  const cols = view.columns ?? config.columns;
  const cta = view.cta ?? config.cta;
  const createHref = view.createHref ?? config.createHref;
  const emptyText = view.empty ?? config.empty;
  const rows = useMemo(() => {
    const lr = typeof liveRows === "function" ? liveRows(tab) : liveRows;
    return lr ?? view.rows ?? config.rows ?? [];
  }, [liveRows, tab, view.rows, config.rows]);

  // unique, non-empty options per filter key, derived from the data
  const optionsByKey = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const f of config.filters) {
      const vals = new Set<string>();
      for (const r of rows) {
        const v = String(r[f.key] ?? "").trim();
        if (v && v !== "-") vals.add(v);
      }
      map[f.key] = [...vals];
    }
    return map;
  }, [config.filters, rows]);

  const filteredRows = useMemo(
    () =>
      rows
        .map((r, idx) => ({ r, idx }))
        .filter(({ r, idx }) =>
          !hidden.has(idx) &&
          config.filters.every((f) => {
            const sel = selected[f.key];
            return !sel || sel === ALL || String(r[f.key]) === sel;
          }),
        ),
    [rows, config.filters, selected, hidden],
  );

  return (
    <div className="rounded-xl border bg-card p-6">
      <h1 className="text-2xl font-semibold tracking-tight">{config.title}</h1>

      {config.tabs && (
        <div className="mt-4 flex flex-wrap gap-2">
          {config.tabs.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => { setTab(i); setHidden(new Set()); }}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                i !== tab && "text-muted-foreground hover:bg-muted",
              )}
              style={
                i === tab
                  ? { backgroundColor: "var(--kim-tab-bg)", color: "var(--kim-tab-fg)" }
                  : undefined
              }
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {config.filters.map((f) => (
            <Select
              key={f.key}
              value={selected[f.key] ?? ALL}
              onValueChange={(v) => setSelected((s) => ({ ...s, [f.key]: v }))}
            >
              <SelectTrigger className="min-w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{f.allLabel}</SelectItem>
                {optionsByKey[f.key]?.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
          {config.filters.length > 0 &&
            Object.values(selected).some((v) => v && v !== ALL) && (
              <Button variant="ghost" size="sm" onClick={() => setSelected({})}>
                ล้างตัวกรอง
              </Button>
            )}
        </div>
        {cta && (
          <Button asChild>
            <Link href={createHref ?? "#"}>{cta}</Link>
          </Button>
        )}
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {cols.map((c) => (
                <TableHead key={c.key} className={cn(c.align === "right" && "text-right")}>
                  {c.label}
                </TableHead>
              ))}
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={cols.length + 1}
                  className="h-28 text-center text-muted-foreground"
                >
                  {rows.length === 0 ? (emptyText ?? "ไม่พบข้อมูล") : "ไม่พบข้อมูลตามตัวกรอง"}
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map(({ r, idx }) => (
                <TableRow key={idx}>
                  {cols.map((c) => (
                    <TableCell
                      key={c.key}
                      className={cn(
                        c.align === "right" && "text-right tabular-nums",
                        c.key === "name" && "font-medium",
                      )}
                    >
                      {detail && c.key === "name" ? (
                        <button
                          type="button"
                          onClick={() => setDetailRow(r)}
                          className="rounded-sm text-left underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {r[c.key] ?? "-"}
                        </button>
                      ) : (
                        r[c.key] ?? "-"
                      )}
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <RowMenu
                      editHref={createHref ? `${createHref}?${rowParams(cols, r, idx, "edit")}` : undefined}
                      copyHref={createHref ? `${createHref}?${rowParams(cols, r, idx, "copy")}` : undefined}
                      onDelete={onDelete ? () => onDelete(idx, tab) : () => setHidden((prev) => new Set(prev).add(idx))}
                      extra={
                        config.quotable ? (
                          // BRU-9 — quotation document is for general customers only
                          String(r.type) === "ลูกค้าพิเศษ" ? (
                            <DropdownMenuItem disabled>
                              <Printer className="size-4" />
                              พิมพ์ใบเสนอราคา (เฉพาะลูกค้าทั่วไป)
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem asChild>
                              <Link
                                href={`/kimpack/quotation?${new URLSearchParams({
                                  name: String(r.name ?? ""),
                                  customer: String(r.customer ?? ""),
                                  year: String(r.year ?? ""),
                                  quarter: String(r.quarter ?? ""),
                                }).toString()}`}
                              >
                                <Printer className="size-4" />
                                พิมพ์ใบเสนอราคา
                              </Link>
                            </DropdownMenuItem>
                          )
                        ) : undefined
                      }
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {`แสดง ${filteredRows.length ? 1 : 0} - ${filteredRows.length} จาก ${filteredRows.length} รายการ`}
        </p>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="ก่อนหน้า" disabled>
            <ChevronLeft className="size-4" />
          </Button>
          {filteredRows.length > 0 && (
            <Button size="icon" aria-label="หน้า 1">
              1
            </Button>
          )}
          <Button variant="outline" size="icon" aria-label="ถัดไป">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {detail && (
        <Dialog open={!!detailRow} onOpenChange={(o) => !o && setDetailRow(null)}>
          <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
            {detailRow && detail(detailRow)}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
