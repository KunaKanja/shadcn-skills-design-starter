import { Suspense } from "react";

import { KimpackListPage } from "@/components/kimpack/list-page";
import { getSettingsConfig } from "@/components/kimpack/config";

export function generateStaticParams() {
  return [
    "printing-parameters",
    "web-parameters",
    "tube-parameters",
    "cap-parameters",
    "total-price-parameters",
    "laminate",
    "diameter",
    "customers",
    "moq",
    "users",
  ].map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  // Suspense: KimpackListPage uses useSearchParams() (required under `output: export`).
  return (
    <Suspense>
      <KimpackListPage config={getSettingsConfig(section)} />
    </Suspense>
  );
}
