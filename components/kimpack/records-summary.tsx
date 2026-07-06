import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type SummaryColumn = { key: string; label: string; align?: "right" };
export type SummaryRow = Record<string, string | number>;

// Summary of existing records — shown at the top of every create page,
// so the user sees what already exists before adding a new one.
export function RecordsSummary({
  title = "รายการที่มีอยู่",
  columns,
  rows,
  emptyText = "ยังไม่มีรายการ",
}: {
  title?: string;
  columns: SummaryColumn[];
  rows: SummaryRow[];
  emptyText?: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <h2 className="mb-3 text-base font-medium">
        {title}
        <span className="ml-2 text-sm font-normal text-muted-foreground">{rows.length} รายการ</span>
      </h2>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.key} className={cn(c.align === "right" && "text-right")}>
                  {c.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-20 text-center text-muted-foreground">
                  {emptyText}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r, i) => (
                <TableRow key={i}>
                  {columns.map((c) => (
                    <TableCell
                      key={c.key}
                      className={cn(
                        c.align === "right" && "text-right tabular-nums",
                        c.key === columns[0].key && "font-medium",
                      )}
                    >
                      {r[c.key] ?? "-"}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
