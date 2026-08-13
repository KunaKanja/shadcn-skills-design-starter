"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { TUBE_ADDONS } from "./config";
import { getStructRecord, saveStructRecord, updateStructRecord, newStructId, timestampNow } from "./store";

type AddonDraft = { custType: string; customer: string; year: string; quarter: string; addons: Record<string, { on: boolean; price: string }> };

const CUSTOMER_TYPES = ["ลูกค้าทั่วไป", "ลูกค้าปลีก", "ลูกค้าพิเศษ", "ลูกค้าสถาบัน"];
const CUSTOMERS = ["P&G (ยาสีฟัน)", "P&G (ยาสระผม)", "ลูกค้าตัวอย่าง 1"];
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
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

export function KimpackTubeAddonForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const editing = sp.get("edit") === "1";
  const copying = sp.get("copy") === "1";
  const clean = (v: string | null) => (v && v !== "-" ? v : "");

  const recId = sp.get("id") ?? undefined;
  const rec = recId ? getStructRecord("tube-addon", recId) : undefined;
  const d = rec?.draft as AddonDraft | undefined;

  const [custType, setCustType] = useState(d?.custType ?? clean(sp.get("type")));
  const [customer, setCustomer] = useState(d?.customer ?? clean(sp.get("customer")));
  const [year, setYear] = useState(d?.year ?? clean(sp.get("year")));
  const [quarter, setQuarter] = useState(d?.quarter ?? clean(sp.get("quarter")));
  // per add-on: enabled + price
  const [addons, setAddons] = useState<Record<string, { on: boolean; price: string }>>(
    () => d?.addons ?? Object.fromEntries(TUBE_ADDONS.map((a) => [a, { on: false, price: "" }])),
  );

  const title = editing ? "แก้ไข Add-on" : copying ? "คัดลอก Add-on" : "ตั้ง Add-on";

  function save() {
    const draft: AddonDraft = { custType, customer, year, quarter, addons };
    const row = { customer: customer || "-", type: custType || "-", year: year || "-", quarter: quarter || "-", modified: timestampNow() };
    if (editing && recId) updateStructRecord("tube-addon", { id: recId, row, draft });
    else saveStructRecord("tube-addon", { id: newStructId("tube-addon"), row, draft });
    router.push("/kimpack/tube");
  }
  const patch = (name: string, p: Partial<{ on: boolean; price: string }>) =>
    setAddons((s) => ({ ...s, [name]: { ...s[name], ...p } }));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/tube"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/tube">ยกเลิก</Link></Button>
          <Button onClick={save}>บันทึก</Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <SelField label="ประเภทลูกค้า" required options={CUSTOMER_TYPES} value={custType} onChange={setCustType} />
          <SelField label="ชื่อลูกค้า" options={CUSTOMERS} value={customer} onChange={setCustomer} />
          <SelField label="ปี" required options={YEARS} value={year} onChange={setYear} />
          <SelField label="Quarter" required options={QUARTERS} value={quarter} onChange={setQuarter} />
        </div>

        {/* add-on list appears after ประเภทลูกค้า is chosen — mirrors the real app */}
        {!custType ? (
          <div className="mt-5 rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
            กรุณาเลือกประเภทลูกค้า เพื่อแสดงรายการ Add-on
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 rounded-lg border bg-muted/30 p-5 md:grid-cols-3">
            {TUBE_ADDONS.map((name) => {
              const a = addons[name];
              return (
                <div key={name} className="flex flex-col gap-1.5">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <Checkbox checked={a.on} onCheckedChange={(v) => patch(name, { on: !!v })} />
                    {name} (฿/Tube)<span className="text-destructive"> *</span>
                  </label>
                  <Input
                    inputMode="decimal"
                    placeholder="ระบุ"
                    value={a.price}
                    disabled={!a.on}
                    onChange={(e) => patch(name, { price: e.target.value })}
                    className={cn(!a.on && "opacity-60")}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
