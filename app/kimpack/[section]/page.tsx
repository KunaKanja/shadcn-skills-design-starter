import { Suspense } from "react";

import { KimpackListPage } from "@/components/kimpack/list-page";
import { getListConfig } from "@/components/kimpack/config";

export function generateStaticParams() {
  return ["printing", "web", "tube", "price"].map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  // Suspense: KimpackListPage uses useSearchParams() to read the BR-G2 context
  return (
    <Suspense>
      <KimpackListPage config={getListConfig(section)} />
    </Suspense>
  );
}
