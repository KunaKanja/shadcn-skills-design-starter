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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { capCustomers, CAP_SOURCE_LABEL, CAP_SOURCE_TYPES, type CapSourceType } from "./config";
import { addCapType, updateCapType, findCapType, newCtId, type CapTypeTier } from "./store";

const CAP_TYPE_OPTIONS = ["Flip-top", "Screw", "Small screw cap", "Disc-top", "Nozzle", "Fez"];
type Tier = { category: string; code: string; moq: string; price: string };

export function CapTypeForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const initialStore = capCustomers.includes(sp.get("store") ?? "") ? (sp.get("store") as string) : capCustomers[0];
  const editId = sp.get("edit") ?? undefined;
  const copyId = sp.get("copy") ?? undefined;
  const editEntry = (editId ?? copyId) ? findCapType(initialStore, (editId ?? copyId) as string) : undefined;

  const [store, setStore] = useState(initialStore);
  const [sourcing, setSourcing] = useState<CapSourceType>((editEntry?.sourcing as CapSourceType) ?? "domestic");
  const [supplier, setSupplier] = useState(editEntry && editEntry.supplier !== "ผลิตเอง (Kim Pai)" ? editEntry.supplier ?? "" : "");
  const [capType, setCapType] = useState(editEntry?.capType ?? "");
  const [duty, setDuty] = useState(editEntry?.duty ?? "");
  const [ship, setShip] = useState(editEntry?.ship ?? "");
  const [tiers, setTiers] = useState<Tier[]>(
    editEntry?.tiers.length
      ? editEntry.tiers.map((t) => ({ category: t.category ?? "", code: t.code ?? "", moq: t.moq, price: t.price }))
      : [{ category: "", code: "", moq: "", price: "" }],
  );
  const [saved, setSaved] = useState(false);

  const isImport = sourcing === "import";
  const needSupplier = sourcing !== "self";
  const canSave = !!capType && tiers.some((t) => t.moq && t.price) && (!needSupplier || !!supplier);

  function save() {
    const entry = {
      id: editId ?? newCtId(),
      capType,
      supplier: needSupplier ? supplier : "ผลิตเอง (Kim Pai)",
      sourcing,
      duty: isImport ? duty : undefined,
      ship: isImport ? ship : undefined,
      tiers: tiers as CapTypeTier[],
    };
    if (editId) updateCapType(store, entry);
    else addCapType(store, entry);
    setSaved(true);
    router.push("/kimpack/cap?tab=types");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/cap?tab=types">
              <ChevronLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{editId ? "แก้ไขซัพพลายเออร์ฝา" : copyId ? "คัดลอกซัพพลายเออร์ฝา" : "ตั้งซัพพลายเออร์ฝา"}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/kimpack/cap?tab=types">ยกเลิก</Link>
          </Button>
          <Button onClick={save} disabled={saved || !canSave}>
            {saved ? "บันทึกแล้ว…" : "บันทึก"}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ร้านค้า<span className="text-destructive"> *</span></Label>
            <Select value={store} onValueChange={setStore} disabled={!!editId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {capCustomers.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">แหล่งที่มา<span className="text-destructive"> *</span></Label>
            <Select value={sourcing} onValueChange={(v) => setSourcing(v as CapSourceType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CAP_SOURCE_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{CAP_SOURCE_LABEL[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ชนิดฝา<span className="text-destructive"> *</span></Label>
            <Select value={capType} onValueChange={setCapType}>
              <SelectTrigger><SelectValue placeholder="เลือกชนิดฝา" /></SelectTrigger>
              <SelectContent>
                {CAP_TYPE_OPTIONS.map((o) => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {needSupplier && (
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">ซัพพลายเออร์<span className="text-destructive"> *</span></Label>
              <Input placeholder="ชื่อซัพพลายเออร์" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
            </div>
          )}

          {isImport && (
            <>
              <div className="flex flex-col gap-1.5">
                <Label className="text-sm">อากรขาเข้า %</Label>
                <Input type="number" inputMode="decimal" placeholder="0" value={duty} onChange={(e) => setDuty(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-sm">ค่าขนส่ง (฿/หลอด)</Label>
                <Input type="number" inputMode="decimal" placeholder="0.00" value={ship} onChange={(e) => setShip(e.target.value)} />
              </div>
            </>
          )}
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-medium">ประเภทฝา · รหัสฝา · ราคาตาม MOQ</h3>
            <Button variant="outline" size="sm" onClick={() => setTiers((t) => [...t, { category: "", code: "", moq: "", price: "" }])}>
              <Plus className="size-4" />
              เพิ่ม MOQ
            </Button>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[170px]">ประเภทฝา</TableHead>
                  <TableHead className="w-[150px]">รหัสฝา</TableHead>
                  <TableHead className="w-[150px]">MOQ</TableHead>
                  <TableHead className="w-[160px]">ราคา (฿/หลอด)</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tiers.map((t, i) => {
                  const patch = (p: Partial<Tier>) => setTiers((arr) => arr.map((x, idx) => (idx === i ? { ...x, ...p } : x)));
                  return (
                    <TableRow key={i}>
                      <TableCell>
                        <Select value={t.category} onValueChange={(v) => patch({ category: v })}>
                          <SelectTrigger className="h-8 w-36"><SelectValue placeholder="เลือก" /></SelectTrigger>
                          <SelectContent>
                            {CAP_TYPE_OPTIONS.map((o) => (
                              <SelectItem key={o} value={o}>{o}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input className="h-8 w-32" placeholder="เช่น M0001" value={t.code} onChange={(e) => patch({ code: e.target.value })} />
                      </TableCell>
                      <TableCell>
                        <Input className="h-8 w-32" placeholder="เช่น 100k" value={t.moq} onChange={(e) => patch({ moq: e.target.value })} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm text-muted-foreground">฿</span>
                          <Input className="h-8 w-28" inputMode="decimal" placeholder="0.00" value={t.price} onChange={(e) => patch({ price: e.target.value })} />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {tiers.length > 1 && (
                          <Button variant="ghost" size="icon" aria-label={`ลบแถว ${i + 1}`} onClick={() => setTiers((arr) => arr.filter((_, idx) => idx !== i))}>
                            <Trash2 className="size-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
