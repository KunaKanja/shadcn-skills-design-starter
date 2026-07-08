import { ChevronDown } from "lucide-react";

export function KimpackTopbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <span className="text-xl font-bold tracking-tight">แดชบอร์ด</span>
      <div className="flex items-center gap-2">
        <div className="text-right leading-tight">
          <div className="text-sm font-medium">Admin User</div>
          <div className="text-xs text-muted-foreground">admin</div>
        </div>
        <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          A
        </div>
        <ChevronDown className="size-4 text-muted-foreground" />
      </div>
    </header>
  );
}
