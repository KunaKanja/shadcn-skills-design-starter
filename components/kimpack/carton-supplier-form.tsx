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
import { exportCustomers } from "./config";
import { addCartonSupplier, updateCartonSupplier, findCartonSupplier, newBoxId, type CartonTier } from "./store";

const GRADE_OPTIONS = ["3-ply", "5-ply KA", "5-ply KI", "7-ply"];

export function CartonSupplierForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const initialStore = exportCustomers.includes(sp.get("store") ?? "") ? (sp.get("store") as string) : exportCustomers[0];
  const editId = sp.get("edit") ?? undefined;
  const copyId = sp.get("copy") ?? undefined;
  const editEntry = (editId ?? copyId) ? findCartonSupplier(initialStore, (editId ?? copyId) as string) : undefined;

  const [store, setStore] = useState(initialStore);
  const [supplier, setSupplier] = useState(editEntry?.supplier ?? "");
  const [tiers, setTiers] = useState<CartonTier[]>(
    editEntry?.tiers.length ? editEntry.tiers.map((t) => ({ grade: t.grade ?? "", code: t.code ?? "", moq: t.moq, price: t.price })) : [{ grade: "", code: "", moq: "", price: "" }],
  );
  const [saved, setSaved] = useState(false);

  const canSave = !!supplier && tiers.some((t) => t.moq && t.price);

  function save() {
    const entry = {
      id: editId ?? newBoxId(),
      supplier,
      tiers: tiers
        .filter((t) => t.moq || t.price || t.code || t.grade)
        .map((t) => ({ grade: t.grade || undefined, code: t.code || undefined, moq: t.moq, price: t.price })),
    };
    if (editId) updateCartonSupplier(store, entry);
    else addCartonSupplier(store, entry);
    setSaved(true);
    router.push("/kimpack/export?tab=carton");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="ย้อนกลับ">
            <Link href="/kimpack/export?tab=carton"><ChevronLeft className="size-4" /></Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{editId ? "แก้ไขซัพพลายเออร์กล่อง" : copyId ? "คัดลอกซัพพลายเออร์กล่อง" : "ตั้งซัพพลายเออร์กล่อง"}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/kimpack/export?tab=carton">ยกเลิก</Link></Button>
          <Button onClick={save} disabled={saved || !canSave}>{saved ? "บันทึกแล้ว…" : "บันทึก"}</Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ร้านค้า<span className="text-destructive"> *</span></Label>
            <Select value={store} onValueChange={setStore} disabled={!!editId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {exportCustomers.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">ซัพพลายเออร์<span className="text-destructive"> *</span></Label>
            <Input placeholder="ชื่อซัพพลายเออร์กล่อง" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-medium">ชนิดกล่อง · รหัสกล่อง · ราคาตาม MOQ</h3>
            <Button variant="outline" size="sm" onClick={() => setTiers((t) => [...t, { grade: "", code: "", moq: "", price: "" }])}>
              <Plus className="size-4" />
              เพิ่ม MOQ
            </Button>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[170px]">ชนิดกล่อง</TableHead>
                  <TableHead className="w-[150px]">รหัสกล่อง</TableHead>
                  <TableHead className="w-[150px]">MOQ</TableHead>
                  <TableHead className="w-[160px]">ราคา (฿/กล่อง)</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tiers.map((t, i) => {
                  const patch = (p: Partial<CartonTier>) => setTiers((arr) => arr.map((x, idx) => (idx === i ? { ...x, ...p } : x)));
                  return (
                    <TableRow key={i}>
                      <TableCell>
                        <Select value={t.grade ?? ""} onValueChange={(v) => patch({ grade: v })}>
                          <SelectTrigger className="h-8 w-36"><SelectValue placeholder="เลือก" /></SelectTrigger>
                          <SelectContent>
                            {GRADE_OPTIONS.map((o) => (
                              <SelectItem key={o} value={o}>{o}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input className="h-8 w-32" placeholder="เช่น BOX-0001" value={t.code ?? ""} onChange={(e) => patch({ code: e.target.value })} />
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
