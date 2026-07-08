"use client";

import { useSearchParams } from "next/navigation";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CapListPage } from "./cap-list-page";
import { CapTypesList } from "./cap-types-tab";

export function CapPage() {
  const sp = useSearchParams();
  const initial = sp.get("tab") === "types" ? "types" : "records";

  return (
    <Tabs defaultValue={initial} className="flex flex-col gap-5">
      <div className="rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-semibold tracking-tight">โครงสร้างฝา</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          โครงสร้างฝาที่บันทึก + ชนิดฝาและราคาตาม MOQ ของแต่ละร้าน
        </p>
        <TabsList className="mt-4">
          <TabsTrigger value="records">โครงสร้างที่บันทึก</TabsTrigger>
          <TabsTrigger value="types">ฐานราคาซัพพลายเออร์ฝา</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="records" className="m-0">
        <CapListPage />
      </TabsContent>
      <TabsContent value="types" className="m-0">
        <CapTypesList />
      </TabsContent>
    </Tabs>
  );
}
