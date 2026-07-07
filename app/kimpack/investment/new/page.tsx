import { Suspense } from "react";

import { KimpackInvestmentForm } from "@/components/kimpack/investment-form";

// Module D — investment cost form (PMT amortisation, multi-item)
export default function Page() {
  return (
    <Suspense>
      <KimpackInvestmentForm />
    </Suspense>
  );
}
