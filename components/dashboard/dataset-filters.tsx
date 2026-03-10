import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DatasetKey } from "@/lib/api-client";
import type { FilterConfig } from "@/lib/dataset-config";

interface DatasetFiltersProps {
  dataset: DatasetKey;
  datasetOptions: Array<{ value: DatasetKey; label: string }>;
  filters: FilterConfig[];
  values: Record<string, string>;
  onDatasetChange: (value: DatasetKey) => void;
  onFilterChange: (key: string, value: string) => void;
  onReset: () => void;
}

export function DatasetFilters(props: DatasetFiltersProps) {
  const hasActiveFilters = Object.values(props.values).some(Boolean);

  return (
    <Card className="border-slate-200/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-medium">Filters</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">Dataset</span>
          <select
            className="h-10 w-64 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none"
            onChange={(event) => props.onDatasetChange(event.target.value as DatasetKey)}
            value={props.dataset}
          >
            {props.datasetOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {props.filters.map((filter) => (
          <label key={filter.key} className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">{filter.label}</span>
            {filter.type === "select" ? (
              <select
                className="h-10 w-48 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none"
                onChange={(event) => props.onFilterChange(filter.key, event.target.value)}
                value={props.values[filter.key] ?? ""}
              >
                <option value="">All</option>
                {filter.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="h-10 w-48 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none"
                onChange={(event) => props.onFilterChange(filter.key, event.target.value)}
                placeholder={filter.placeholder ?? `Filter by ${filter.label.toLowerCase()}`}
                type={filter.type}
                value={props.values[filter.key] ?? ""}
              />
            )}
          </label>
        ))}

        {hasActiveFilters ? (
          <Button className="h-10" onClick={props.onReset} variant="outline">
            Reset
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
