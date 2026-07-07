import { Suspense } from "react";

import { QuotationPrint } from "@/components/kimpack/quotation-print";

// Module F — printable quotation composed from a price structure (BR-F1/F2).
// Standalone route (not under /kimpack/price) so it doesn't shadow the [section]
// list route. Suspense: QuotationPrint reads useSearchParams() for row context.
export default function Page() {
  return (
    <Suspense>
      <QuotationPrint />
    </Suspense>
  );
}
