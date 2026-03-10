"use client";

import { useState } from "react";
import { CountryDailyDashboard } from "@/components/datasets/country-daily-dashboard";
import { GlobalDaywiseDashboard } from "@/components/datasets/global-daywise-dashboard";
import { GlobalMonthlyDashboard } from "@/components/datasets/global-monthly-dashboard";
import { LatestCountryDashboard } from "@/components/datasets/latest-country-dashboard";
import { USCountyDashboard } from "@/components/datasets/us-county-dashboard";
import { WorldometerDashboard } from "@/components/datasets/worldometer-dashboard";
import type { DatasetKey } from "@/lib/api-client";

export default function DeathsTable() {
  const [dataset, setDataset] = useState<DatasetKey>("deaths");

  if (dataset === "trends") {
    return <CountryDailyDashboard dataset={dataset} onDatasetChange={setDataset} />;
  }
  if (dataset === "daywise") {
    return <GlobalDaywiseDashboard dataset={dataset} onDatasetChange={setDataset} />;
  }
  if (dataset === "us-counties") {
    return <USCountyDashboard dataset={dataset} onDatasetChange={setDataset} />;
  }
  if (dataset === "latest") {
    return <LatestCountryDashboard dataset={dataset} onDatasetChange={setDataset} />;
  }
  if (dataset === "worldometer") {
    return <WorldometerDashboard dataset={dataset} onDatasetChange={setDataset} />;
  }
  return <GlobalMonthlyDashboard dataset={dataset} onDatasetChange={setDataset} />;
}
