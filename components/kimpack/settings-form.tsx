"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Plus, Trash2 } from "lucide-react";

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
import { getSettingsConfig, settingsColumns, CUSTOMER_TYPES, type Row } from "./config";
import {
  addSettingRow,
  updateSettingRow,
  getSettingRows,
  parseVarOptions,
  encodeVarOptions,
  type VarOption,
} from "./store";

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

  // Option sub-table (item 5) — prefilled from the source row on edit/copy.
  const [options, setOptions] = useState<VarOption[]>(() => {
    if (!editing && !copying) return [];
    const srcIdx = idxParam != null ? Number(idxParam) : null;
    const srcRow = srcIdx != null ? getSettingRows(section)[srcIdx] : undefined;
    return parseVarOptions(srcRow);
  });

  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));
  const isOption = (values.kind ?? "") === "ตัวเลือก";
  const title = editing ? `แก้ไข: ${cfg.title}` : copying ? `คัดลอก: ${cfg.title}` : cfg.cta ?? `เพิ่ม: ${cfg.title}`;

  const addOption = () => setOptions((o) => [...o, { name: "", status: "เปิดใช้งาน" }]);
  const patchOption = (i: number, patch: Partial<VarOption>) =>
    setOptions((o) => o.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const removeOption = (i: number) => setOptions((o) => o.filter((_, j) => j !== i));

  function save() {
    const row: Row = {};
    for (const c of cols) {
      const raw = values[c.key] ?? "";
      if (c.key === "units") {
        row.units = isOption ? options.filter((o) => o.name.trim()).length : Number(raw) || 0;
      } else {
        row[c.key] = NUMERIC_KEYS.has(c.key) ? Number(raw) || 0 : raw || (c.key === "status" ? "เปิดใช้งาน" : "");
      }
    }
    // Persist the option sub-table only for "ตัวเลือก" variables (item 5).
    if (isOption) row.options = encodeVarOptions(options.filter((o) => o.name.trim()));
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
    // ประเภทลูกค้า — locked to the 4 canonical types (item 11).
    if (c.key === "type") {
      return <SelField label={c.label} options={CUSTOMER_TYPES} value={v} onChange={(x) => set(c.key, x)} />;
    }
    // จำนวนหน่วยของตัวแปร — auto-computed & read-only for a "ตัวเลือก" variable.
    if (c.key === "units" && isOption) {
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="text-sm">{c.label}</Label>
          <Input value={options.filter((o) => o.name.trim()).length} readOnly disabled />
          <span className="text-xs text-muted-foreground">คำนวณจากจำนวนตัวเลือกอัตโนมัติ</span>
        </div>
      );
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

      {isOption && (
        <div className="rounded-xl border bg-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-medium">รายการตัวเลือก</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                ค่าตัวเลือกจริงของตัวแปรนี้ — ฟอร์มโครงสร้างดึงไปเป็น dropdown · จำนวนหน่วย = {options.filter((o) => o.name.trim()).length}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={addOption}>
              <Plus className="size-4" />เพิ่มตัวเลือก
            </Button>
          </div>

          {options.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              ยังไม่มีตัวเลือก — กด “เพิ่มตัวเลือก”
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {options.map((o, i) => (
                <div key={i} className="flex flex-wrap items-end gap-2">
                  <div className="flex min-w-[180px] flex-1 flex-col gap-1.5">
                    <Label className="text-xs">ชื่อตัวเลือก</Label>
                    <Input value={o.name} placeholder="เช่น Offset" onChange={(e) => patchOption(i, { name: e.target.value })} />
                  </div>
                  <div className="flex w-32 flex-col gap-1.5">
                    <Label className="text-xs">ค่า/หน่วย (ถ้ามี)</Label>
                    <Input value={o.value ?? ""} inputMode="decimal" placeholder="—" onChange={(e) => patchOption(i, { value: e.target.value })} />
                  </div>
                  <div className="flex w-36 flex-col gap-1.5">
                    <Label className="text-xs">สถานะ</Label>
                    <Select value={o.status} onValueChange={(v) => patchOption(i, { status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button variant="ghost" size="icon" aria-label={`ลบตัวเลือก ${o.name || i + 1}`} onClick={() => removeOption(i)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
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
