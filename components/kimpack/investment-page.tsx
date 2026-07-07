"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";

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
import {
  getInvestmentSnapshot,
  getInvestmentServerSnapshot,
  subscribeInvestment,
  deleteInvestmentRecord,
} from "./store";

const money = (n: number) =>
  `฿${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function InvestmentPage() {
  const records = useSyncExternalStore(subscribeInvestment, getInvestmentSnapshot, getInvestmentServerSnapshot);

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">การลงทุน (แม่พิมพ์ / อุปกรณ์)</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            บันทึกต้นทุนลงทุนต่อออเดอร์ + ค่าตัดจำหน่าย PMT → ต้นทุน/หลอด (BR-D1/D2)
          </p>
        </div>
        <Button asChild>
          <Link href="/kimpack/investment/new">
            <Plus className="size-4" />
            ตั้งต้นทุนการลงทุน
          </Link>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ชื่อรายการ</TableHead>
              <TableHead>ลูกค้า</TableHead>
              <TableHead>Quarter</TableHead>
              <TableHead className="text-right">จำนวนรายการ</TableHead>
              <TableHead className="text-right">เงินลงทุนรวม</TableHead>
              <TableHead className="text-right">ค่าตัดจำหน่าย/เดือน</TableHead>
              <TableHead className="text-right">฿/หลอด</TableHead>
              <TableHead>วันที่แก้ไข</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                  ยังไม่มีต้นทุนการลงทุน — กด “ตั้งต้นทุนการลงทุน” เพื่อเพิ่ม
                </TableCell>
              </TableRow>
            ) : (
              records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>{r.customer}</TableCell>
                  <TableCell>{r.quarter}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.itemCount}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(r.totalPrincipal)}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(r.totalMonthly)}</TableCell>
                  <TableCell className="text-right tabular-nums">{baht(r.perUnit)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.modified}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" aria-label={`ลบ ${r.name}`} onClick={() => deleteInvestmentRecord(r.id)}>
                      <Trash2 className="size-4" />
                    </Button>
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
