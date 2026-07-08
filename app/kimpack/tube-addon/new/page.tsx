import { Suspense } from "react";

import { KimpackTubeAddonForm } from "@/components/kimpack/tube-addon-form";

// การตั้ง Add-on (หน้าโครงสร้างหลอด) — standalone route so it doesn't shadow [section].
export default function Page() {
  return (
    <Suspense>
      <KimpackTubeAddonForm />
    </Suspense>
  );
}
