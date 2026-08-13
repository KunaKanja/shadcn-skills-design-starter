"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Info } from "lucide-react";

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
import { getStructRecord, saveStructRecord, updateStructRecord, newStructId, timestampNow } from "./store";

type WasteDraft = { year: string; quarter: string; waste: string };
const YEARS = ["2026", "2027", "2028", "2029", "2030", "2031"];
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];

function SelField({ label, options, value, onChange, required }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void; required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full"><SelectValue placeholder="เลือก" /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

// การคิด Waste — global per ปี/ไตรมาส (BR — ไม่ผูกลูกค้า).
export function KimpackPrintingWasteForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const editing = sp.get("edit") === "1";
  const copying = sp.get("copy") === "1";
  const clean = (v: string | null) => (v && v !== "-" ? v : "");
  const cleanPct = (v: string | null) => (v ? v.replace("%", "").trim() : "");

  const recId = sp.get("id") ?? undefined;
  const rec = recId ? getStructRecord("printing-waste", recId) : undefined;
  const d = rec?.draft as WasteDraft | undefined;

  const [year, setYear] = useState(d?.year ?? clean(sp.get("year")));
  const [quarter, setQuarter] = useState(d?.quarter ?? clean(sp.get("quarter")));
  const [waste, setWaste] = useState(d?.waste ?? cleanPct(sp.get("waste")));

  const title = editing ? "แก้ไขการคิด Waste" : copying ? "คัดลอกการคิด Waste" : "ตั้งการคิด Waste";

  function save() {
    const draft: WasteDraft = { year, quarter, waste };
    const row = { year: year || "-", quarter: quarter || "-", waste: (waste || "0") + "%", scope: "ทุกลูกค้า (Global)", modified: timestampNow() };
    if (editing && recId) updateStructRecord("printing-waste", { id: recId, row, draft });
    else saveStructRecord("printing-waste", { id: newStructId("printing-waste"), row, draft });
    router.push("/kimpack/printing");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/printing"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/printing">ยกเลิก</Link></Button>
          <Button onClick={save}>บันทึก</Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Info className="size-4" aria-hidden />
          Waste การพิมพ์ตั้งเป็นค่ากลางต่อปี/ไตรมาส ใช้กับทุกลูกค้า (ไม่ผูกลูกค้ารายใด)
        </p>
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <SelField label="ปี" required options={YEARS} value={year} onChange={setYear} />
          <SelField label="Quarter" required options={QUARTERS} value={quarter} onChange={setQuarter} />
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">Waste %<span className="text-destructive"> *</span></Label>
            <Input inputMode="decimal" placeholder="เช่น 5" value={waste} onChange={(e) => setWaste(e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}
