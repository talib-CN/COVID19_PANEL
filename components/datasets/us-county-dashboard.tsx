import type { DatasetKey } from "@/lib/api-client";
import { DashboardView } from "@/components/dashboard/dashboard-view";

interface USCountyDashboardProps {
  dataset: DatasetKey;
  onDatasetChange: (dataset: DatasetKey) => void;
}

export function USCountyDashboard(props: USCountyDashboardProps) {
  return <DashboardView dataset={props.dataset} onDatasetChange={props.onDatasetChange} />;
}
