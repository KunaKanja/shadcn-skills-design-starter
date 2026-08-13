"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";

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
import { getSettingsConfig, settingsColumns, type Row } from "./config";
import { addSettingRow, updateSettingRow } from "./store";

const STATUS_OPTS = ["เปิดใช้งาน", "ปิดใช้งาน"];
const KIND_OPTS = ["ป้อนข้อความ", "ตัวเลือก"];
const NUMERIC_KEYS = new Set(["units", "width"]);

export function KimpackSettingsForm({ section }: { section: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const cfg = getSettingsConfig(section);
  const cols = settingsColumns(section);

  const editing = sp.get("edit") === "1";
  const copying = sp.get("copy") === "1";
  const idxParam = sp.get("idx");
  const editIdx = editing && idxParam != null ? Number(idxParam) : null;
  const back = `/kimpack/settings/${section}`;

  const [values, setValues] = useState<Record<string, string>>(() => {
    const o: Record<string, string> = {};
    for (const c of cols) {
      const v = sp.get(c.key);
      o[c.key] = editing || copying ? (v && v !== "-" ? v : "") : c.key === "status" ? "เปิดใช้งาน" : "";
    }
    return o;
  });

  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));
  const title = editing ? `แก้ไข: ${cfg.title}` : copying ? `คัดลอก: ${cfg.title}` : cfg.cta ?? `เพิ่ม: ${cfg.title}`;

  function save() {
    const row: Row = {};
    for (const c of cols) {
      const raw = values[c.key] ?? "";
      row[c.key] = NUMERIC_KEYS.has(c.key) ? Number(raw) || 0 : raw || (c.key === "status" ? "เปิดใช้งาน" : "");
    }
    if (editIdx != null) updateSettingRow(section, editIdx, row);
    else addSettingRow(section, row);
    router.push(back);
  }

  function fieldFor(c: { key: string; label: string }) {
    const v = values[c.key] ?? "";
    if (c.key === "status") {
      return <SelField label={c.label} options={STATUS_OPTS} value={v} onChange={(x) => set(c.key, x)} />;
    }
    if (c.key === "kind") {
      return <SelField label={c.label} options={KIND_OPTS} value={v} onChange={(x) => set(c.key, x)} />;
    }
    return (
      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">{c.label}</Label>
        <Input
          value={v}
          inputMode={NUMERIC_KEYS.has(c.key) ? "decimal" : undefined}
          placeholder="ระบุ"
          onChange={(e) => set(c.key, e.target.value)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href={back}><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href={back}>ยกเลิก</Link></Button>
          <Button onClick={save}>{editing ? "บันทึกการแก้ไข" : "บันทึก"}</Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          {cols.map((c) => (
            <div key={c.key}>{fieldFor(c)}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SelField({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full"><SelectValue placeholder="เลือก" /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
