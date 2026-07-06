import { Suspense } from "react";

import { ExportPage } from "@/components/kimpack/export-page";

// ต้นทุน Export — tabs: saved export costs + carton supplier DB (uses useSearchParams for ?tab)
export default function Page() {
  return (
    <Suspense>
      <ExportPage />
    </Suspense>
  );
}
