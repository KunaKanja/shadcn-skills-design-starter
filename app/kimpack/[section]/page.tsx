import { Suspense } from "react";

import { KimpackStructList } from "@/components/kimpack/struct-list";

export function generateStaticParams() {
  // "price" has a dedicated route (app/kimpack/price) with a detail modal.
  return ["printing", "web", "tube"].map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  // Store-backed list (item 1) — save→list→refresh→edit/delete. Suspense: reads useSearchParams().
  return (
    <Suspense>
      <KimpackStructList section={section} />
    </Suspense>
  );
}
