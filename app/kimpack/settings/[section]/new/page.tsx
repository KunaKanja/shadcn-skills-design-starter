import { Suspense } from "react";

import { KimpackSettingsForm } from "@/components/kimpack/settings-form";
import { SETTINGS_SECTIONS } from "@/components/kimpack/config";

export function generateStaticParams() {
  return SETTINGS_SECTIONS.map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  // Suspense: the form uses useSearchParams() (edit / copy / idx prefill).
  return (
    <Suspense>
      <KimpackSettingsForm section={section} />
    </Suspense>
  );
}
