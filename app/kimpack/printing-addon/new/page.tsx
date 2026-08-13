import { Suspense } from "react";

import { KimpackPrintingAddonForm } from "@/components/kimpack/printing-addon-form";

export default function Page() {
  // Suspense: the form uses useSearchParams() (edit / copy / context prefill).
  return (
    <Suspense>
      <KimpackPrintingAddonForm />
    </Suspense>
  );
}
