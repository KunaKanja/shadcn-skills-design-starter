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
import { capCustomers, CAP_SOURCE_LABEL, type CapSourceType } from "./config";
import { RowMenu } from "./row-menu";
import {
  getCapTypesBlobSnapshot,
  getCapTypesBlobServer,
  subscribeCapTypes,
  deleteCapType,
} from "./store";

export function CapTypesList() {
  const [store, setStore] = useState(capCustomers[0]);
  const blob = useSyncExternalStore(subscribeCapTypes, getCapTypesBlobSnapshot, getCapTypesBlobServer);
  const entries = blob[store] ?? [];

  return (
    <div className="rounded-xl border bg-card p-6">
      <h2 className="text-lg font-semibold tracking-tight">ฐานราคาซัพพลายเออร์ฝา</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        ตั้งซัพพลายเออร์ + ชนิดฝา + ราคาตาม MOQ ของแต่ละร้าน (แต่ละร้านมีชนิดฝา/ซัพพลายเออร์ต่างกัน)
      </p>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">ร้านค้า</Label>
          <Select value={store} onValueChange={setStore}>
            <SelectTrigger className="min-w-[220px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {capCustomers.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button asChild>
          <Link href={`/kimpack/cap/type/new?store=${encodeURIComponent(store)}`}>ตั้งซัพพลายเออร์ฝา</Link>
        </Button>
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ชนิดฝา</TableHead>
              <TableHead>ซัพพลายเออร์</TableHead>
              <TableHead>แหล่งที่มา</TableHead>
              <TableHead>ราคาตาม MOQ</TableHead>
              <TableHead className="text-right">จำนวน MOQ</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  ยังไม่มีซัพพลายเออร์ฝาของร้านนี้ — กด “ตั้งซัพพลายเออร์ฝา” เพื่อเพิ่ม
                </TableCell>
              </TableRow>
            ) : (
              entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.capType || "-"}</TableCell>
                  <TableCell>{e.supplier || "-"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {e.sourcing ? CAP_SOURCE_LABEL[e.sourcing as CapSourceType] : "-"}
                    {e.sourcing === "import" && e.duty ? ` · อากร ${e.duty}%` : ""}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {e.tiers.map((t) => `${t.code ? t.code + " · " : ""}${t.moq || "-"} · ฿${t.price || "0"}`).join("   ,   ") || "-"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{e.tiers.length}</TableCell>
                  <TableCell className="text-right">
                    <RowMenu
                      editHref={`/kimpack/cap/type/new?store=${encodeURIComponent(store)}&edit=${e.id}`}
                      copyHref={`/kimpack/cap/type/new?store=${encodeURIComponent(store)}&copy=${e.id}`}
                      onDelete={() => deleteCapType(store, e.id)}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
