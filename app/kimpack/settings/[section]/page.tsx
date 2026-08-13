import { Suspense } from "react";

import { KimpackSettingsList } from "@/components/kimpack/settings-list";
import { SETTINGS_SECTIONS } from "@/components/kimpack/config";

export function generateStaticParams() {
  return SETTINGS_SECTIONS.map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  // Suspense: the list uses useSearchParams() (required under `output: export`).
  return (
    <Suspense>
      <KimpackSettingsList section={section} />
    </Suspense>
  );
}
