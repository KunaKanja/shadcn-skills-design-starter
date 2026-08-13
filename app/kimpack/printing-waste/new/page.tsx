import { Suspense } from "react";

import { KimpackPrintingWasteForm } from "@/components/kimpack/printing-waste-form";

export default function Page() {
  // Suspense: the form uses useSearchParams() (edit / copy prefill).
  return (
    <Suspense>
      <KimpackPrintingWasteForm />
    </Suspense>
  );
}
