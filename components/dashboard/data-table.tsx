import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardRow } from "@/lib/api-client";
import type { ColumnConfig } from "@/lib/dataset-config";

interface DataTableProps {
  title: string;
  rows: DashboardRow[];
  columns: ColumnConfig<DashboardRow>[];
  footer: ReactNode;
  onEdit: (row: DashboardRow) => void;
  onDelete: (row: DashboardRow) => void;
}

export function DataTable(props: DataTableProps) {
  return (
    <Card className="border-slate-200/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{props.title}</CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <div className="overflow-x-auto px-6">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-3 py-3">ID</th>
                {props.columns.map((column) => (
                  <th key={column.key} className="px-3 py-3">
                    {column.label}
                  </th>
                ))}
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {props.rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 text-sm text-slate-700 transition-colors hover:bg-slate-50">
                  <td className="px-3 py-3">{row.id}</td>
                  {props.columns.map((column) => (
                    <td key={column.key} className={`px-3 py-3 ${column.className ?? ""}`}>
                      {column.render(row)}
                    </td>
                  ))}
                  <td className="px-3 py-3">
                    <div className="flex gap-1">
                      <Button onClick={() => props.onEdit(row)} size="icon-sm" variant="ghost">
                        <Pencil className="size-4" />
                      </Button>
                      <Button className="text-rose-600" onClick={() => props.onDelete(row)} size="icon-sm" variant="ghost">
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {props.footer}
      </CardContent>
    </Card>
  );
}
