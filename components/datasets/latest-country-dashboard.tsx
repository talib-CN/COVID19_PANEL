import type { DatasetKey } from "@/lib/api-client";
import { DashboardView } from "@/components/dashboard/dashboard-view";

interface LatestCountryDashboardProps {
  dataset: DatasetKey;
  onDatasetChange: (dataset: DatasetKey) => void;
}

export function LatestCountryDashboard(props: LatestCountryDashboardProps) {
  return <DashboardView dataset={props.dataset} onDatasetChange={props.onDatasetChange} />;
}
