"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, Lock } from "lucide-react";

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
import type { FormConfig, FormField } from "./config";

// Sample option sets so select fields are pickable in the prototype.
const DEFAULT_OPTIONS: Record<string, string[]> = {
  ปี: ["2026", "2027"],
  Quarter: ["Q1", "Q2", "Q3", "Q4"],
  ประเภทลูกค้า: ["ลูกค้าทั่วไป", "ลูกค้าปลีก", "ลูกค้าพิเศษ", "ลูกค้าสถาบัน"],
  ชื่อลูกค้า: ["P&G (ยาสีฟัน)", "P&G (ยาสระผม)", "ลูกค้าตัวอย่าง 1", "ลูกค้าตัวอย่าง 2"],
  ประเภทการพิมพ์: ["Offset", "Silkscreen", "Digital", "Gravure", "Flexo", "Letterpress"],
  เคลือบเงา: ["Matte", "Gloss", "Soft touch", "Spot UV"],
  Silkscreen: ["มี", "ไม่มี"],
  "Cold stamp": ["มี", "ไม่มี"],
  "Hot stamp": ["มี", "ไม่มี"],
  Hologram: ["มี", "ไม่มี"],
  "Add-ons": ["มี", "ไม่มี"],
  "MOQ Test-UAT": ["ตัวเลือก A", "ตัวเลือก B", "ตัวเลือก C"],
};

function Field({ f, defaultValue }: { f: FormField; defaultValue?: string }) {
  const options = f.options ?? DEFAULT_OPTIONS[f.label] ?? ["ตัวเลือก 1", "ตัวเลือก 2"];
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm" htmlFor={f.label}>
        {f.label}
        {f.required && <span className="text-destructive"> *</span>}
      </Label>
      {f.type === "select" ? (
        <Select defaultValue={defaultValue || undefined}>
          <SelectTrigger id={f.label} className="w-full">
            <SelectValue placeholder={f.placeholder ?? "เลือก"} />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input id={f.label} placeholder={f.placeholder ?? "ระบุ"} defaultValue={defaultValue} />
      )}
    </div>
  );
}

function LockedField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}</Label>
      <div className="flex h-9 items-center justify-between rounded-md border bg-muted px-3 text-sm text-muted-foreground">
        {value || "-"}
        <Lock className="size-3.5" aria-hidden />
      </div>
    </div>
  );
}

export function KimpackFormPage({ config }: { config: FormConfig }) {
  const sp = useSearchParams();

  // Edit / คัดลอก — opened from a row's ⋯. Prototype: prefill from the row's
  // columns (mock rows aren't persisted, so this is a prefilled form).
  const editing = sp.get("edit") === "1";
  const copying = sp.get("copy") === "1";
  const fromRow = editing || copying;
  const editName = sp.get("name");
  const displayName = editName && editName !== "-" ? editName : undefined;

  const clean = (v: string | null) => (v && v !== "-" ? v : undefined);
  // Prefill any field whose label maps to a row column (copy = identical values).
  const prefillFor = (label: string): string | undefined => {
    if (!fromRow) return undefined;
    if (label === "ชื่อลูกค้า") return clean(sp.get("customer"));
    if (label.startsWith("ชื่อ")) return clean(sp.get("name"));
    if (label === "ประเภทลูกค้า") return clean(sp.get("type"));
    if (label === "ปี") return clean(sp.get("year"));
    if (label === "Quarter") return clean(sp.get("quarter"));
    if (label === "Annual volume") return clean(sp.get("volume"));
    return undefined;
  };

  // BR-G4: locked client/year/quarter context — only for the status-page create
  // flow (not edit/copy, where those values are editable prefilled fields).
  const lockedContext = {
    customer: sp.get("customer") ?? undefined,
    year: sp.get("year") ?? undefined,
    quarter: sp.get("quarter") ?? undefined,
  };
  const hasContext = !fromRow && !!(lockedContext.customer || lockedContext.year || lockedContext.quarter);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href={config.backHref}>
              <ChevronLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">
            {editing
              ? `แก้ไข${displayName ? `: ${displayName}` : ""}`
              : copying
                ? `คัดลอก${displayName ? `: ${displayName}` : ""}`
                : config.title}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={config.backHref}>ยกเลิก</Link>
          </Button>
          <Button>{editing ? "บันทึกการแก้ไข" : "บันทึก"}</Button>
        </div>
      </div>

      {/* BR-G4: client/year/quarter carried from the status page — pre-filled & locked */}
      {hasContext && (
        <div className="rounded-xl border bg-card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-medium">
            <Lock className="size-4" aria-hidden />
            ข้อมูลอ้างอิง (ล็อกจากหน้าภาพรวมสถานะ)
          </h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
            <LockedField label="ชื่อลูกค้า" value={lockedContext.customer} />
            <LockedField label="ปี" value={lockedContext.year} />
            <LockedField label="Quarter" value={lockedContext.quarter} />
          </div>
        </div>
      )}

      {config.groups.map((g, gi) => (
        <div key={gi} className="rounded-xl border bg-card p-6">
          {g.title && <h2 className="mb-4 text-base font-medium">{g.title}</h2>}
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
            {g.fields.map((f) => (
              <Field key={f.label} f={f} defaultValue={prefillFor(f.label)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
