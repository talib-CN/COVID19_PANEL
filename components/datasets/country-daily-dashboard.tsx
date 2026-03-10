import type { DatasetKey } from "@/lib/api-client";
import { DashboardView } from "@/components/dashboard/dashboard-view";

interface CountryDailyDashboardProps {
  dataset: DatasetKey;
  onDatasetChange: (dataset: DatasetKey) => void;
}

export function CountryDailyDashboard(props: CountryDailyDashboardProps) {
  return <DashboardView dataset={props.dataset} onDatasetChange={props.onDatasetChange} />;
}
