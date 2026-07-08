import { Suspense } from "react";

import { KimpackCapForm } from "@/components/kimpack/cap-form";

// Custom cap pricing form (overrides the generic [section]/new for cap)
export default function Page() {
  return (
    <Suspense>
      <KimpackCapForm />
    </Suspense>
  );
}
