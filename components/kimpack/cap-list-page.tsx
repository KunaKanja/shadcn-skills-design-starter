"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { baht } from "./config";
import { deleteCapRecord, getCapSnapshot, getCapServerSnapshot, subscribeCap } from "./store";
import { RowMenu } from "./row-menu";

export function CapListPage() {
  const records = useSyncExternalStore(subscribeCap, getCapSnapshot, getCapServerSnapshot);

  function remove(id: string) {
    deleteCapRecord(id);
  }

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {records.length} รายการ · บันทึกไว้ในเครื่อง (prototype)
        </p>
        <Button asChild>
          <Link href="/kimpack/cap/new">ตั้งโครงสร้างฝา</Link>
        </Button>
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>รหัสฝา</TableHead>
              <TableHead>ชื่อลูกค้า</TableHead>
              <TableHead>ปี</TableHead>
              <TableHead>Quarter</TableHead>
              <TableHead>การจัดหา</TableHead>
              <TableHead>ซัพพลายเออร์</TableHead>
              <TableHead className="text-right">ค่าฝาสุทธิ</TableHead>
              <TableHead>วันที่แก้ไข</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-28 text-center text-muted-foreground">
                  ไม่พบข้อมูลโครงสร้างฝา — กด “ตั้งโครงสร้างฝา” เพื่อเพิ่ม
                </TableCell>
              </TableRow>
            ) : (
              records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.code}</TableCell>
                  <TableCell>{r.customer}</TableCell>
                  <TableCell>{r.year}</TableCell>
                  <TableCell>{r.quarter}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.mode}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.supplier}</TableCell>
                  <TableCell className="text-right tabular-nums" style={{ color: "var(--kim-done)" }}>
                    {r.tiers[0] ? baht(r.tiers[0].net) : "-"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.modified}</TableCell>
                  <TableCell className="text-right">
                    <RowMenu editHref={`/kimpack/cap/new?edit=${r.id}`} copyHref={`/kimpack/cap/new?copy=${r.id}`} onDelete={() => remove(r.id)} />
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
