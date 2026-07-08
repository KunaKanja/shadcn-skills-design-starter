"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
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
import { cartonSuppliers, exportCustomers, baht } from "./config";
import { RowMenu } from "./row-menu";
import {
  getCartonBlobSnapshot,
  getCartonBlobServer,
  subscribeCartonSuppliers,
  deleteCartonSupplier,
} from "./store";

export function CartonSuppliersTab() {
  const [store, setStore] = useState(exportCustomers[0]);
  const blob = useSyncExternalStore(subscribeCartonSuppliers, getCartonBlobSnapshot, getCartonBlobServer);
  const entries = blob[store] ?? [];

  // BR-B4 — general pool from config, shown read-only alongside store-added suppliers
  const pool = cartonSuppliers.filter((s) => s.customer === "*" || s.customer === store);

  return (
    <div className="rounded-xl border bg-card p-6">
      <h2 className="text-lg font-semibold tracking-tight">ฐานราคาซัพพลายเออร์กล่อง</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        ตั้งซัพพลายเออร์กล่อง + ราคาตาม MOQ (โครงสร้างเดียวกับฐานราคาฝา · BR-B4)
      </p>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">ร้านค้า</Label>
          <Select value={store} onValueChange={setStore}>
            <SelectTrigger className="min-w-[220px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {exportCustomers.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button asChild>
          <Link href={`/kimpack/export/carton/new?store=${encodeURIComponent(store)}`}>ตั้งซัพพลายเออร์กล่อง</Link>
        </Button>
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ซัพพลายเออร์</TableHead>
              <TableHead>ชนิด · รหัส · MOQ · ราคา</TableHead>
              <TableHead className="text-right">จำนวน MOQ</TableHead>
              <TableHead>ที่มา</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {pool.map((s) => (
              <TableRow key={s.id} className="bg-muted/20">
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {s.tiers.map((t) => `${t.moq} · ${baht(t.price)}`).join("   ,   ")}
                </TableCell>
                <TableCell className="text-right tabular-nums">{s.tiers.length}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{s.customer === "*" ? "พูลกลาง" : "ดีลลูกค้า"}</TableCell>
                <TableCell />
              </TableRow>
            ))}
            {entries.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-medium">{e.supplier || "-"}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {e.tiers
                    .map((t) => [t.grade, t.code, t.moq || "-", `฿${t.price || "0"}`].filter(Boolean).join(" · "))
                    .join("   ,   ") || "-"}
                </TableCell>
                <TableCell className="text-right tabular-nums">{e.tiers.length}</TableCell>
                <TableCell className="text-xs text-muted-foreground">เพิ่มเอง</TableCell>
                <TableCell className="text-right">
                  <RowMenu
                    editHref={`/kimpack/export/carton/new?store=${encodeURIComponent(store)}&edit=${e.id}`}
                    copyHref={`/kimpack/export/carton/new?store=${encodeURIComponent(store)}&copy=${e.id}`}
                    onDelete={() => deleteCartonSupplier(store, e.id)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
