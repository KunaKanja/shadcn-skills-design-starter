import { Suspense } from "react";

import { InvestmentPage } from "@/components/kimpack/investment-page";

// Module D — investment records list (BR-D1/D2)
export default function Page() {
  return (
    <Suspense>
      <InvestmentPage />
    </Suspense>
  );
}
