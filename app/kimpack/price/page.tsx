import { Suspense } from "react";

import { KimpackPriceList } from "@/components/kimpack/price-list";

export default function Page() {
  // Suspense: the list uses useSearchParams() (BR-G2 context).
  return (
    <Suspense>
      <KimpackPriceList />
    </Suspense>
  );
}
