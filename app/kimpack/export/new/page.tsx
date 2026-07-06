import { Suspense } from "react";

import { KimpackExportForm } from "@/components/kimpack/export-form";

// Module B — Export cost form (Incoterms + shipping + packing + live breakdown)
export default function Page() {
  return (
    <Suspense>
      <KimpackExportForm />
    </Suspense>
  );
}
