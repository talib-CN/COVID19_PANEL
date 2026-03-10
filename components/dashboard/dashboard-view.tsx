"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";
import { DatasetFilters } from "@/components/dashboard/dataset-filters";
import { MetricsCards } from "@/components/dashboard/metrics-cards";
import { PaginationControls } from "@/components/dashboard/pagination-controls";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteRecord, fetchDatasetPage, updateRecord, type DashboardRow, type DatasetKey } from "@/lib/api-client";
import { createFilterState, datasetConfigs, datasetOptions, type ColumnConfig, type DatasetConfig } from "@/lib/dataset-config";

interface DashboardViewProps {
  dataset: DatasetKey;
  onDatasetChange: (dataset: DatasetKey) => void;
}

export function DashboardView({ dataset, onDatasetChange }: DashboardViewProps) {
  const config = datasetConfigs[dataset] as DatasetConfig<DashboardRow>;
  const [rows, setRows] = useState<DashboardRow[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>(() => createFilterState(dataset));
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRow, setSelectedRow] = useState<DashboardRow | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string | number>>({});
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    setFilters(createFilterState(dataset));
    setPage(0);
    setError("");
  }, [dataset]);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");
      try {
        const response = await fetchDatasetPage<DashboardRow>(config.endpoint, { page, size: 10, ...filters });
        if (cancelled) return;
        setRows(response.content);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      } catch (loadError) {
        if (!cancelled) {
          setRows([]);
          setError(loadError instanceof Error ? loadError.message : "Failed to load data");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [config.endpoint, filters, page]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(0);
  };

  const handleReset = () => {
    setFilters(createFilterState(dataset));
    setPage(0);
  };

  const handleEdit = (row: DashboardRow) => {
    setSelectedRow(row);
    setEditForm({ ...row });
    setEditOpen(true);
  };

  const handleDelete = (row: DashboardRow) => {
    setSelectedRow(row);
    setDeleteOpen(true);
  };

  const saveEdit = async () => {
    if (!selectedRow) return;
    try {
      await updateRecord(dataset, selectedRow.id, editForm);
      setRows((current) => current.map((row) => (row.id === selectedRow.id ? ({ ...row, ...editForm } as DashboardRow) : row)));
      setEditOpen(false);
      setSelectedRow(null);
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Update failed");
    }
  };

  const confirmDelete = async () => {
    if (!selectedRow) return;
    try {
      await deleteRecord(dataset, selectedRow.id);
      setRows((current) => current.filter((row) => row.id !== selectedRow.id));
      setTotalElements((current) => Math.max(0, current - 1));
      setDeleteOpen(false);
      setSelectedRow(null);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
        <header className="space-y-2">
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950">COVID-19 Analytics Dashboard</h1>
          <p className="max-w-3xl text-sm text-slate-600">{config.description}</p>
        </header>

        <MetricsCards metrics={config.buildMetrics(rows, totalElements)} />
        <DatasetFilters dataset={dataset} datasetOptions={datasetOptions} filters={config.filters} onDatasetChange={onDatasetChange} onFilterChange={handleFilterChange} onReset={handleReset} values={filters} />
        <AnalyticsCharts charts={config.buildCharts(rows)} />

        {loading ? <Card><CardContent className="py-12 text-center text-slate-500">Loading dashboard data...</CardContent></Card> : null}
        {!loading && error ? <Card><CardContent className="py-6 text-sm text-rose-600">{error}</CardContent></Card> : null}
        {!loading && !error && rows.length === 0 ? <Card><CardContent className="py-12 text-center text-slate-500">{config.emptyMessage}</CardContent></Card> : null}

        {!loading && !error && rows.length > 0 ? (
          <DataTable
            columns={config.columns as ColumnConfig<DashboardRow>[]}
            footer={<PaginationControls currentCount={rows.length} onPageChange={setPage} page={page} totalElements={totalElements} totalPages={totalPages} />}
            onDelete={handleDelete}
            onEdit={handleEdit}
            rows={rows}
            title={config.label}
          />
        ) : null}

        <AlertDialog onOpenChange={setDeleteOpen} open={deleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Record</AlertDialogTitle>
              <AlertDialogDescription>This action permanently removes the selected record from the current dataset.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog onOpenChange={setEditOpen} open={editOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Record</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {config.editFields.map((field) => (
                <label key={field.key} className="block space-y-2">
                  <span className="text-sm font-medium text-slate-700">{field.label}</span>
                  <input
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    onChange={(event) =>
                      setEditForm((current) => ({
                        ...current,
                        [field.key]: field.type === "number" ? Number(event.target.value || 0) : event.target.value,
                      }))
                    }
                    type={field.type}
                    value={editForm[field.key] ?? ""}
                  />
                </label>
              ))}
            </div>
            <DialogFooter>
              <Button onClick={() => setEditOpen(false)} variant="outline">Cancel</Button>
              <Button onClick={saveEdit}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
