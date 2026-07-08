import { Suspense } from "react";

import { CapPage } from "@/components/kimpack/cap-page";

// โครงสร้างฝา — tabs: saved structures + per-store cap types (CapPage uses useSearchParams for ?tab)
export default function Page() {
  return (
    <Suspense>
      <CapPage />
    </Suspense>
  );
}
