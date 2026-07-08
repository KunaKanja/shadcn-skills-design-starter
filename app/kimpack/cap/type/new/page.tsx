import { Suspense } from "react";

import { CapTypeForm } from "@/components/kimpack/cap-type-form";

// สร้างชนิดฝา — CapTypeForm uses useSearchParams() to pre-select the store (?store)
export default function Page() {
  return (
    <Suspense>
      <CapTypeForm />
    </Suspense>
  );
}
