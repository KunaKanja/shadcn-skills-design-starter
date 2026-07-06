"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { baht } from "./config";
import { CartonSuppliersTab } from "./carton-suppliers-tab";
import {
  getExportSnapshot,
  getExportServerSnapshot,
  subscribeExport,
  deleteExportRecord,
} from "./store";

const money = (n: number) =>
  `฿${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function ExportRecordsTab() {
  const records = useSyncExternalStore(subscribeExport, getExportSnapshot, getExportServerSnapshot);

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">ต้นทุน Export</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Incoterms + ค่าขนส่ง + บรรจุ รวมเป็นต้นทุนเดียว ป้อนเข้าโครงสร้างราคารวม (BR-B7)
          </p>
        </div>
        <Button asChild>
          <Link href="/kimpack/export/new">
            <Plus className="size-4" />
            ตั้งต้นทุน Export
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
              <TableHead>Incoterms</TableHead>
              <TableHead>เฟรท</TableHead>
              <TableHead>ปลายทาง</TableHead>
              <TableHead className="text-right">฿/หลอด</TableHead>
              <TableHead className="text-right">ต้นทุนรวม</TableHead>
              <TableHead>วันที่แก้ไข</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                  ยังไม่มีต้นทุน Export — กด “ตั้งต้นทุน Export” เพื่อเพิ่ม
                </TableCell>
              </TableRow>
            ) : (
              records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>{r.customer}</TableCell>
                  <TableCell>{r.quarter}</TableCell>
                  <TableCell>{r.incoterm}</TableCell>
                  <TableCell className="text-muted-foreground">{r.freightType}</TableCell>
                  <TableCell className="text-muted-foreground">{r.destination}</TableCell>
                  <TableCell className="text-right tabular-nums">{baht(r.perTube)}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(r.total)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.modified}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" aria-label={`ลบ ${r.name}`} onClick={() => deleteExportRecord(r.id)}>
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

export function ExportPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const tab = sp.get("tab") === "carton" ? "carton" : "records";

  return (
    <Tabs value={tab} onValueChange={(v) => router.push(`/kimpack/export${v === "carton" ? "?tab=carton" : ""}`)} className="flex flex-col gap-5">
      <TabsList>
        <TabsTrigger value="records">ต้นทุน Export</TabsTrigger>
        <TabsTrigger value="carton">ฐานราคากล่อง</TabsTrigger>
      </TabsList>
      <TabsContent value="records" className="mt-0">
        <ExportRecordsTab />
      </TabsContent>
      <TabsContent value="carton" className="mt-0">
        <CartonSuppliersTab />
      </TabsContent>
    </Tabs>
  );
}
