import { Suspense } from "react";

import { KimpackListPage } from "@/components/kimpack/list-page";
import { getListConfig } from "@/components/kimpack/config";

// Landing = ข้อมูลการพิมพ์ (matches the real app's default view).
// Rendered directly instead of redirect() so it works under `output: export`.
// Suspense: KimpackListPage uses useSearchParams() to read the BR-G2 context.
export default function KimpackHome() {
  return (
    <Suspense>
      <KimpackListPage config={getListConfig("printing")} />
    </Suspense>
  );
}
