import type { Metadata } from "next";

import { KimpackSidebar } from "@/components/kimpack/sidebar";
import { KimpackTopbar } from "@/components/kimpack/topbar";

export const metadata: Metadata = {
  title: "Kim Pack Costing (Phase 1 prototype)",
  description: "Phase 1 prototype cloned from kimpai-web — orange admin theme",
};

export default function KimpackLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="kimpack min-h-screen bg-background text-foreground">
      <KimpackTopbar />
      <div className="flex">
        <KimpackSidebar />
        <main className="min-h-[calc(100vh-4rem)] flex-1 bg-muted/30 p-6">{children}</main>
      </div>
    </div>
  );
}
