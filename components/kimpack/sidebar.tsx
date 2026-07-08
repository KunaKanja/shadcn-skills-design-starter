"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { NAV } from "./config";

export function KimpackSidebar() {
  const pathname = usePathname();
  const inSettings = pathname.startsWith("/kimpack/settings");
  const [openSettings, setOpenSettings] = useState(inSettings);
  const [openVars, setOpenVars] = useState(pathname.includes("parameters"));

  function Item({ href, label, indent = 0 }: { href: string; label: string; indent?: number }) {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={cn(
          "block rounded-md px-3 py-2 text-sm transition-colors",
          indent === 1 && "pl-6",
          indent === 2 && "pl-9",
          active ? "bg-muted font-medium text-foreground" : "text-foreground/80 hover:bg-muted/60",
        )}
      >
        {label}
      </Link>
    );
  }

  return (
    <aside className="w-64 shrink-0 border-r bg-background p-3">
      <nav className="flex flex-col gap-0.5">
        {NAV.main.map((n) => (
          <Item key={n.href} href={n.href} label={n.label} />
        ))}

        <div className="mt-3 px-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground">
          เฟส 2
        </div>
        {NAV.phase2.map((n) => (
          <Item key={n.href} href={n.href} label={n.label} />
        ))}

        <button
          type="button"
          onClick={() => setOpenSettings((v) => !v)}
          className="mt-2 flex items-center justify-between rounded-md px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-muted/60"
          aria-expanded={openSettings}
        >
          ตั้งค่า
          <ChevronDown className={cn("size-4 transition-transform", openSettings && "rotate-180")} />
        </button>

        {openSettings && (
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => setOpenVars((v) => !v)}
              className="flex items-center justify-between rounded-md py-2 pr-3 pl-6 text-sm text-foreground/80 transition-colors hover:bg-muted/60"
              aria-expanded={openVars}
            >
              ตั้งค่าตัวแปร
              <ChevronDown className={cn("size-4 transition-transform", openVars && "rotate-180")} />
            </button>
            {openVars && NAV.settingsVars.map((n) => <Item key={n.href} href={n.href} label={n.label} indent={2} />)}
            {NAV.settingsOther.map((n) => (
              <Item key={n.href} href={n.href} label={n.label} indent={1} />
            ))}
          </div>
        )}
      </nav>
    </aside>
  );
}
