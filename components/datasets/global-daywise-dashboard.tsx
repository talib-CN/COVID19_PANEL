import type { DatasetKey } from "@/lib/api-client";
import { DashboardView } from "@/components/dashboard/dashboard-view";

interface GlobalDaywiseDashboardProps {
  dataset: DatasetKey;
  onDatasetChange: (dataset: DatasetKey) => void;
}

export function GlobalDaywiseDashboard(props: GlobalDaywiseDashboardProps) {
  return <DashboardView dataset={props.dataset} onDatasetChange={props.onDatasetChange} />;
}
