import { Suspense } from "react";

import { KimpackFormPage } from "@/components/kimpack/form-page";
import { KimpackWebForm } from "@/components/kimpack/web-form";
import { KimpackTubeForm } from "@/components/kimpack/tube-form";
import { KimpackPrintingForm } from "@/components/kimpack/printing-form";
import { getFormConfig } from "@/components/kimpack/config";

export function generateStaticParams() {
  return ["printing", "web", "tube", "price"].map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  // printing / web / tube have dedicated forms mirroring the real app; others use the generic form.
  // Suspense: all read useSearchParams() (BR-G4 context / edit / copy).
  return (
    <Suspense>
      {section === "web" ? (
        <KimpackWebForm />
      ) : section === "tube" ? (
        <KimpackTubeForm />
      ) : section === "printing" ? (
        <KimpackPrintingForm />
      ) : (
        <KimpackFormPage config={getFormConfig(section)} />
      )}
    </Suspense>
  );
}
