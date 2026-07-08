"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Copy, MoreVertical, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Shared ⋯ row menu — edit / คัดลอก (copy) / delete, matching the real app.
// Each action takes a link (href) or a click handler.
export function RowMenu({
  editHref,
  onEdit,
  copyHref,
  onCopy,
  onDelete,
  deleteLabel = "ลบ",
  extra,
}: {
  editHref?: string;
  onEdit?: () => void;
  copyHref?: string;
  onCopy?: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
  extra?: ReactNode;
}) {
  const hasTop = editHref || onEdit || copyHref || onCopy || extra;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="ตัวเลือก">
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {extra}
        {editHref ? (
          <DropdownMenuItem asChild>
            <Link href={editHref}>
              <Pencil className="size-4" />
              แก้ไข
            </Link>
          </DropdownMenuItem>
        ) : onEdit ? (
          <DropdownMenuItem onClick={onEdit}>
            <Pencil className="size-4" />
            แก้ไข
          </DropdownMenuItem>
        ) : null}
        {copyHref ? (
          <DropdownMenuItem asChild>
            <Link href={copyHref}>
              <Copy className="size-4" />
              คัดลอก
            </Link>
          </DropdownMenuItem>
        ) : onCopy ? (
          <DropdownMenuItem onClick={onCopy}>
            <Copy className="size-4" />
            คัดลอก
          </DropdownMenuItem>
        ) : null}
        {onDelete && (
          <>
            {hasTop && <DropdownMenuSeparator />}
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              <Trash2 className="size-4" />
              {deleteLabel}
            </DropdownMenuItem>
          </>
        )}
        {!hasTop && !onDelete && <DropdownMenuItem disabled>ไม่มีตัวเลือก</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
