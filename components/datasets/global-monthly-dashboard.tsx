import type { DatasetKey } from "@/lib/api-client";
import { DashboardView } from "@/components/dashboard/dashboard-view";

interface GlobalMonthlyDashboardProps {
  dataset: DatasetKey;
  onDatasetChange: (dataset: DatasetKey) => void;
}

export function GlobalMonthlyDashboard(props: GlobalMonthlyDashboardProps) {
  return <DashboardView dataset={props.dataset} onDatasetChange={props.onDatasetChange} />;
}
