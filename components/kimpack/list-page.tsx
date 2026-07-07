"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, MoreVertical, Printer } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import type { ListConfig } from "./config";

const ALL = "__all__";

export function KimpackListPage({ config }: { config: ListConfig }) {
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
  const rows = useMemo(() => config.rows ?? [], [config.rows]);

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
      rows.filter((r) =>
        config.filters.every((f) => {
          const sel = selected[f.key];
          return !sel || sel === ALL || String(r[f.key]) === sel;
        }),
      ),
    [rows, config.filters, selected],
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
              onClick={() => setTab(i)}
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
        {config.cta && (
          <Button asChild>
            <Link href={config.createHref ?? "#"}>{config.cta}</Link>
          </Button>
        )}
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {config.columns.map((c) => (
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
                  colSpan={config.columns.length + 1}
                  className="h-28 text-center text-muted-foreground"
                >
                  {rows.length === 0 ? (config.empty ?? "ไม่พบข้อมูล") : "ไม่พบข้อมูลตามตัวกรอง"}
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((r, i) => (
                <TableRow key={i}>
                  {config.columns.map((c) => (
                    <TableCell
                      key={c.key}
                      className={cn(
                        c.align === "right" && "text-right tabular-nums",
                        c.key === "name" && "font-medium",
                      )}
                    >
                      {r[c.key] ?? "-"}
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="ตัวเลือก">
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {config.quotable ? (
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
                        ) : (
                          <DropdownMenuItem disabled>ไม่มีตัวเลือก</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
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
    </div>
  );
}
