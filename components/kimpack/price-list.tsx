"use client";

import { Fragment, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Download,
  Info,
  Paperclip,
  Printer,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { KimpackListPage } from "./list-page";
import {
  getListConfig,
  findQuarterCost,
  assembleQuarter,
  prevQuarterAssembled,
  PREV_QUARTER,
  PRICE_COMPONENTS,
  priceStructures,
  groupBase,
  baht,
  type PriceComponentKey,
  type Row,
} from "./config";
import {
  buildQuarterCost,
  getInvestmentPerUnit,
  getCustomerMoqTiers,
  getPriceMeta,
  setPriceMeta,
  priceMetaKey,
} from "./store";

const setAt = (arr: number[], i: number, v: string) =>
  arr.map((x, j) => (j === i ? (v === "" ? 0 : Number(v) || 0) : x));

function PriceDetail({ row }: { row: Row }) {
  const customer = String(row.customer ?? "-");
  const year = String(row.year ?? "-");
  const quarter = String(row.quarter ?? "-");
  const name = String(row.name ?? "-");
  // Prefer costs assembled from real saved records (item 2); fall back to seed.
  // Either way the MOQ axis follows the customer's tier set (item 10).
  const built = buildQuarterCost(customer, year, quarter);
  const seed = findQuarterCost(customer, year, quarter);
  const qc = built ?? (seed ? { ...seed, moqTiers: getCustomerMoqTiers(customer) } : undefined);
  const isSeed = !built;

  // %กำไร / %Variable Waste editable per MOQ (item 3.3) — session-only in the modal.
  const [margin, setMargin] = useState<number[]>(qc?.marginPct ?? []);
  const [waste, setWaste] = useState<number[]>(qc?.wastePct ?? []);
  const rows = qc ? assembleQuarter(qc, margin, waste) : [];

  // Previous quarter for the QoQ column (item 3.4) — prefer real records, else seed.
  const pq = qc ? PREV_QUARTER[qc.quarter] : undefined;
  const realPrev = qc && pq ? buildQuarterCost(qc.customer, qc.year, pq) : null;
  const prev = qc ? (realPrev ? assembleQuarter(realPrev) : prevQuarterAssembled(qc)) : null;

  // Sub-line breakdown (item 3.2) — derived from the Module-C price structure
  // leaves, scaled proportionally so each component's sub-lines sum to its net.
  const struct = priceStructures.find(
    (s) => s.customer === customer && s.year === year && s.quarter === quarter,
  );
  // Investment ฿/หลอด folded into cap (item 4) — shown as its own sub-line.
  // On the real (built) path the cap column already includes it, so structure
  // leaves scale to (cap − investment); on the seed path cap excludes it.
  const invPerUnit = getInvestmentPerUnit(customer, year, quarter);
  const fromReal = !isSeed;

  const [openMoq, setOpenMoq] = useState<string | null>(null);
  // หมายเหตุ + แนบไฟล์ persisted per price structure (item 16).
  const metaKey = priceMetaKey(customer, year, quarter);
  const initMeta = getPriceMeta(metaKey);
  const [note, setNote] = useState(initMeta.note);
  const [fileName, setFileName] = useState(initMeta.fileName);
  const [fileData, setFileData] = useState(initMeta.fileData);
  const fileRef = useRef<HTMLInputElement>(null);

  function saveNote(v: string) {
    setNote(v);
    setPriceMeta(metaKey, { note: v, fileName, fileData });
  }
  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result ?? "");
      setFileName(f.name);
      setFileData(data);
      setPriceMeta(metaKey, { note, fileName: f.name, fileData: data });
    };
    reader.readAsDataURL(f);
  }
  function clearFile() {
    setFileName("");
    setFileData("");
    if (fileRef.current) fileRef.current.value = "";
    setPriceMeta(metaKey, { note, fileName: "", fileData: "" });
  }

  function subLines(key: PriceComponentKey, compVal: number) {
    const g = struct?.groups.find((gr) => gr.key === key);
    const total = g ? groupBase(g) : 0;
    if (!g || total <= 0) return [];
    return g.children.map((ch) => ({ label: ch.label, val: (compVal * ch.base) / total }));
  }

  function exportCsv() {
    const header = ["MOQ", "ค่าพิมพ์สุทธิ", "ค่า Web", "ค่าทำหลอดสุทธิ", "ค่าฝาสุทธิ", "รวมต้นทุน", "Waste%", "กำไร%", "ราคาก่อนปรับ"];
    const lines = rows.map((r) =>
      [r.moq, r.printing, r.web, r.tube, r.cap, r.subtotal, r.wastePct, r.marginPct, r.beforeAdjust.toFixed(2)].join(","),
    );
    const csv = [`${customer} ${year} ${quarter}`, header.join(","), ...lines].join("\n");
    const a = document.createElement("a");
    a.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
    a.download = `price-${customer}-${year}-${quarter}.csv`;
    a.click();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex flex-wrap items-center gap-2">
          {name}
          <span
            className="rounded px-1.5 py-0.5 text-[11px] font-normal"
            style={isSeed ? { background: "var(--muted)", color: "var(--muted-foreground)" } : { background: "var(--kim-done)", color: "var(--background)" }}
          >
            {isSeed ? "ประมาณการ (seed)" : "จากข้อมูลจริง"}
          </span>
        </DialogTitle>
        <DialogDescription>
          {customer} · {year} · {quarter} — แตกต้นทุน 4 องค์ประกอบต่อ MOQ · แก้ %Waste/กำไร เพื่อดูผลต่อราคาก่อนปรับ (ปรับในหน้านี้ไม่บันทึกถาวร)
        </DialogDescription>
      </DialogHeader>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          ยังไม่มีข้อมูลต้นทุนสำหรับ {customer} {year} {quarter} — ตั้งค่าในหน้าโครงสร้างราคารวม
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[120px]">MOQ</TableHead>
                  <TableHead className="text-right">ค่าพิมพ์สุทธิ</TableHead>
                  <TableHead className="text-right">ค่า Web</TableHead>
                  <TableHead className="text-right">ค่าทำหลอดสุทธิ</TableHead>
                  <TableHead className="text-right">ค่าฝาสุทธิ</TableHead>
                  <TableHead className="text-right">รวมต้นทุน</TableHead>
                  <TableHead className="w-[92px]">Waste %</TableHead>
                  <TableHead className="w-[92px]">กำไร %</TableHead>
                  <TableHead className="text-right">ราคาก่อนปรับ</TableHead>
                  <TableHead className="text-right">QoQ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r, i) => {
                  const prevPrice = prev?.[i]?.beforeAdjust;
                  const qoq = prevPrice && prevPrice > 0 ? (r.beforeAdjust / prevPrice - 1) * 100 : null;
                  const expanded = openMoq === r.moq;
                  return (
                    <Fragment key={r.moq}>
                      <TableRow>
                        <TableCell className="font-medium">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 hover:underline"
                            aria-expanded={expanded}
                            aria-label={`แตกรายละเอียด MOQ ${r.moq}`}
                            onClick={() => setOpenMoq((o) => (o === r.moq ? null : r.moq))}
                          >
                            {expanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                            {r.moq}
                          </button>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.printing)}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.web)}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.tube)}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{baht(r.cap)}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{baht(r.subtotal)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Input type="number" inputMode="decimal" className="h-8 w-14" value={waste[i] ?? 0} onChange={(e) => setWaste((a) => setAt(a, i, e.target.value))} />
                            <span className="text-xs text-muted-foreground">%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Input type="number" inputMode="decimal" className="h-8 w-14" value={margin[i] ?? 0} onChange={(e) => setMargin((a) => setAt(a, i, e.target.value))} />
                            <span className="text-xs text-muted-foreground">%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">{baht(r.beforeAdjust)}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {qoq == null ? (
                            <span className="text-muted-foreground">—</span>
                          ) : (
                            <span
                              className="inline-flex items-center justify-end gap-0.5 text-sm"
                              style={{ color: qoq > 0 ? "var(--destructive)" : qoq < 0 ? "var(--kim-done)" : undefined }}
                            >
                              {qoq !== 0 && (qoq > 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />)}
                              {qoq > 0 ? "+" : ""}{qoq.toFixed(1)}%
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                      {expanded && (
                        <TableRow>
                          <TableCell colSpan={10} className="bg-muted/30 p-0">
                            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                              {PRICE_COMPONENTS.map((comp) => {
                                const compVal = Number(r[comp.key] ?? 0);
                                // cap already includes Investment on the built path — scale structure leaves to the rest.
                                const scaleVal = comp.key === "cap" && fromReal ? compVal - invPerUnit : compVal;
                                const lines = subLines(comp.key, scaleVal);
                                return (
                                  <div key={comp.key} className="rounded-lg border bg-card p-3">
                                    <div className="mb-2 flex items-center justify-between gap-2">
                                      <span className="text-xs font-medium">{comp.label}</span>
                                      <span className="text-xs font-semibold tabular-nums">{baht(compVal)}</span>
                                    </div>
                                    {lines.length === 0 && comp.key !== "cap" ? (
                                      <p className="text-xs text-muted-foreground">ยังไม่มีรายละเอียดย่อย</p>
                                    ) : (
                                      <ul className="flex flex-col gap-1">
                                        {lines.map((l) => (
                                          <li key={l.label} className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                            <span>{l.label}</span>
                                            <span className="tabular-nums">{baht(l.val)}</span>
                                          </li>
                                        ))}
                                        {comp.key === "cap" && (
                                          <li className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                            <span>Investment{!built && " (ประมาณการ)"}</span>
                                            <span className="tabular-nums">{built ? baht(invPerUnit) : "—"}</span>
                                          </li>
                                        )}
                                      </ul>
                                    )}
                                  </div>
                                );
                              })}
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
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            ราคาก่อนปรับ = รวมต้นทุน × (1 + Waste%) × (1 + กำไร%) · ค่า Web รวม ICIS แล้ว · QoQ เทียบราคาก่อนปรับกับไตรมาสก่อนหน้า · กด MOQ เพื่อแตก sub-line{struct ? " (สัดส่วนจากโครงสร้างราคา Module C)" : " — ยังไม่มีโครงสร้างราคาสำหรับไตรมาสนี้"} · ค่าฝาสุทธิรวม Investment (PMT amortised) แล้ว
          </p>
        </>
      )}

      <div className="mt-2 flex flex-col gap-1.5">
        <Label htmlFor="price-note" className="text-sm">หมายเหตุ</Label>
        <Textarea id="price-note" value={note} onChange={(e) => saveNote(e.target.value)} placeholder="บันทึกหมายเหตุสำหรับโครงสร้างราคานี้" />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">แนบไฟล์</Label>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" className="hidden" onChange={onPickFile} />
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Paperclip className="size-4" />{fileName ? "เปลี่ยนไฟล์" : "เลือกไฟล์"}
          </Button>
          {fileName ? (
            <>
              {fileData ? (
                <a href={fileData} download={fileName} className="text-sm font-medium text-primary underline underline-offset-2">
                  {fileName}
                </a>
              ) : (
                <span className="text-sm">{fileName}</span>
              )}
              <Button variant="ghost" size="icon" aria-label="ลบไฟล์แนบ" onClick={clearFile}>
                <X className="size-4" />
              </Button>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">ยังไม่ได้แนบไฟล์</span>
          )}
        </div>
      </div>

      <div className="mt-2 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="size-4" />พิมพ์
        </Button>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="size-4" />Export CSV
        </Button>
      </div>
    </>
  );
}

// /price list with a detail modal on row (name) click.
export function KimpackPriceList() {
  return <KimpackListPage config={getListConfig("price")} detail={(row) => <PriceDetail row={row} />} />;
}
