import { Suspense } from "react";

import { CartonSupplierForm } from "@/components/kimpack/carton-supplier-form";

// สร้างซัพพลายเออร์กล่อง — CartonSupplierForm uses useSearchParams() to pre-select the store (?store)
export default function Page() {
  return (
    <Suspense>
      <CartonSupplierForm />
    </Suspense>
  );
}
