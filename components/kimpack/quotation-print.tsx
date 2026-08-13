"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  QUOTATION_COMPANY,
  QUOTATION_SUBJECT,
  QUOTATION_INTRO,
  QUOTATION_TERMS,
  QUOTATION_SIGNERS,
  QUOTATION_NOTES,
  buildQuotation,
  findQuarterCost,
  assembleQuarter,
  thaiDate,
  baht,
  type AssembledTier,
} from "./config";
import { buildQuarterCost, getCustomerMoqTiers, findStructRecords } from "./store";

export function QuotationPrint() {
  const sp = useSearchParams();
  const customer = sp.get("customer") ?? "-";
  const year = sp.get("year") ?? "-";
  const quarter = sp.get("quarter") ?? "-";
  const q = buildQuotation({ name: sp.get("name") ?? undefined, customer, year, quarter });

  // item 17 — real per-customer MOQ set + assembled per-MOQ prices (match /price).
  const built = buildQuarterCost(customer, year, quarter);
  const seedQc = findQuarterCost(customer, year, quarter);
  const qc = built ?? (seedQc ? { ...seedQc, moqTiers: getCustomerMoqTiers(customer) } : undefined);
  const tiers = qc ? assembleQuarter(qc) : [];
  const moqCols = tiers.map((t) => t.moq);

  // A scenario re-prices each tier with its tube/cap overlay %, then re-applies
  // that tier's waste/margin — so the base scenario (0/0) equals /price's beforeAdjust.
  const scenarioPrice = (t: AssembledTier, tubePct: number, capPct: number) => {
    const sub = t.printing + t.web + t.tube * (1 + tubePct / 100) + t.cap * (1 + capPct / 100);
    return sub * (1 + t.wastePct / 100) * (1 + t.marginPct / 100);
  };
  const scenarios = q.adjustments.map((a) => ({
    ...a,
    prices: tiers.map((t) => ({ moq: t.moq, price: scenarioPrice(t, a.tube, a.cap) })),
  }));

  // Product / web spec pulled from the real web structure record when present (item 17).
  const webDraft = findStructRecords("web", { customer, year, quarter })[0]?.draft as
    | { laminates?: { laminateWeb?: string; specs?: Record<string, string>[] }[] }
    | undefined;
  const wspec = webDraft?.laminates?.[0]?.specs?.[0];
  const wlam = webDraft?.laminates?.[0]?.laminateWeb;
  const layersLine = wspec ? [wspec.layer1, wspec.layer2, wspec.layer3].filter(Boolean).join(" / ") : "";
  const colorLine = wspec ? [wspec.color1, wspec.color2, wspec.color3].filter(Boolean).join(" / ") : "";
  const webSpec = wspec
    ? [
        [wlam, wspec.thickness].filter(Boolean).join(" "),
        layersLine && `Layers: ${layersLine}`,
        colorLine && `สี: ${colorLine}`,
      ].filter((l): l is string => Boolean(l))
    : q.webSpec;
  const productSpec = wspec
    ? [
        q.structureName,
        ["Dia.", wspec.diameter, wspec.tubeLength && `x ${wspec.tubeLength} mm.`].filter(Boolean).join(" "),
        "ราคาดังกล่าวรวมราคาฝาแล้ว",
      ]
    : q.productSpec;

  return (
    <div className="flex flex-col gap-4">
      {/* toolbar — hidden on print */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/price"><ChevronLeft className="size-4" /></Link>
          </Button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">ใบเสนอราคา (พรีวิว)</h1>
            <p className="text-sm text-muted-foreground">{q.customer} · {q.quarter} · {q.year}</p>
          </div>
        </div>
        <Button onClick={() => window.print()}>
          <Printer className="size-4" />
          พิมพ์
        </Button>
      </div>

      {/* the quotation sheet */}
      <div className="kim-quote mx-auto w-full max-w-[820px] rounded-lg border bg-card p-10 text-[13px] leading-relaxed text-foreground shadow-sm">
        {/* header */}
        <div className="flex items-start gap-4 border-b pb-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded bg-primary text-center text-xs font-bold leading-tight text-primary-foreground">
            KIM<br />PACK
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-base font-bold">{QUOTATION_COMPANY.name}</span>
            <span className="text-[11px] text-muted-foreground">{QUOTATION_COMPANY.office}</span>
            <span className="text-[11px] text-muted-foreground">{QUOTATION_COMPANY.branch}</span>
          </div>
        </div>

        {/* meta */}
        <div className="mt-4 flex flex-col gap-0.5">
          <div className="flex gap-2"><span className="w-16 shrink-0 text-muted-foreground">เลขที่</span><span className="font-medium">{q.docNo}</span></div>
          <div className="flex gap-2"><span className="w-16 shrink-0 text-muted-foreground">วันที่</span><span>{thaiDate(new Date())}</span></div>
          <div className="flex gap-2"><span className="w-16 shrink-0 text-muted-foreground">เรื่อง</span><span>{QUOTATION_SUBJECT}</span></div>
          <div className="flex gap-2"><span className="w-16 shrink-0 text-muted-foreground">เรียน</span><span className="font-medium">{q.contact} — {q.customer}</span></div>
        </div>

        <p className="mt-4 indent-8 text-justify">{QUOTATION_INTRO}</p>

        {/* price table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-[11px]">
            <thead>
              <tr className="border bg-muted/50">
                <th className="border p-1.5 text-left align-bottom">Diameter x Sleeve Length</th>
                <th className="border p-1.5 text-center" colSpan={moqCols.length}>
                  จำนวนการสั่งซื้อ / ครั้ง / ขนาด (บาท/หลอด)
                </th>
                <th className="border p-1.5 text-left align-bottom">ชนิด WEB / งานพิมพ์ / ฝา</th>
                <th className="border p-1.5 text-left align-bottom">หมายเหตุ</th>
              </tr>
              <tr className="border bg-muted/30">
                <th className="border p-1" />
                {moqCols.map((m) => (
                  <th key={m} className="border p-1 text-center font-medium">{m}</th>
                ))}
                <th className="border p-1" />
                <th className="border p-1" />
              </tr>
            </thead>
            <tbody>
              {scenarios.map((s, si) => (
                <tr key={si} className="border align-top">
                  <td className="border p-1.5">
                    <div className="font-medium underline">{s.label}</div>
                    {si === 0 &&
                      productSpec.map((line) => <div key={line}>{line}</div>)}
                    {(s.tube !== 0 || s.cap !== 0) && (
                      <div className="mt-1 text-muted-foreground">
                        {s.tube !== 0 && <div>- หลอด ปรับเพิ่ม {s.tube > 0 ? "+" : ""}{s.tube}%</div>}
                        {s.cap !== 0 && <div>- ฝา ปรับเพิ่ม {s.cap > 0 ? "+" : ""}{s.cap}%</div>}
                      </div>
                    )}
                  </td>
                  {s.prices.map((p) => (
                    <td key={p.moq} className="border p-1 text-right tabular-nums">{baht(p.price)}</td>
                  ))}
                  <td className="border p-1.5">
                    {si === 0 && webSpec.map((line) => <div key={line}>{line}</div>)}
                  </td>
                  <td className="border p-1.5">
                    {si === 0 && q.remarks.map((line) => <div key={line}>{line}</div>)}
                  </td>
                </tr>
              ))}
              <tr className="border">
                <td className="border p-1.5 text-center text-muted-foreground" colSpan={moqCols.length + 3}>
                  * ราคาขายอาจมีการเปลี่ยนแปลงตามการปรับขึ้นของวัตถุดิบ
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex flex-col gap-0.5">
          <span>ราคาขายดังกล่าวยังไม่รวม Vat 7%</span>
          {q.icisPct !== 0 && (
            // BR-F2 / BRU-10 — ICIS Net Change % is disclosed automatically when an adjustment exists
            <span className="font-medium">ICIS Net Change: {q.icisPct > 0 ? "+" : ""}{q.icisPct}%</span>
          )}
        </div>

        {/* terms */}
        <div className="mt-3 flex flex-col gap-0.5">
          {QUOTATION_TERMS.map((t) => (
            <div key={t.label} className="flex gap-2">
              <span className="w-40 shrink-0 text-muted-foreground">{t.label}</span>
              <span>: {t.value}</span>
            </div>
          ))}
        </div>

        <p className="mt-4 indent-8">จึงเรียนมาเพื่อโปรดพิจารณา ทั้งนี้บริษัทฯ หวังเป็นอย่างยิ่งว่าการเสนอราคาดังกล่าว คงจะได้รับโอกาสการเป็นคู่ค้าในการผลิตหลอดให้กับบริษัทของท่าน</p>

        {/* signatures */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-center text-[11px]">
          {QUOTATION_SIGNERS.map((s) => (
            <div key={s.name} className="flex flex-col items-center gap-1">
              <div className="mt-6 w-full border-t pt-1">{s.name}</div>
              <span className="text-muted-foreground">{s.role}</span>
            </div>
          ))}
        </div>

        {/* notes */}
        <div className="mt-6 border-t pt-3 text-[10px] text-muted-foreground">
          <span className="font-medium">หมายเหตุ</span>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            {QUOTATION_NOTES.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
