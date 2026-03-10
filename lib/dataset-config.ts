import type { ReactNode } from "react";
import type {
  CountryTrend,
  CovidDeath,
  DashboardRow,
  DatasetKey,
  DatasetRecordMap,
  DaywiseSummary,
  LatestCountry,
  USCounty,
  Worldometer,
} from "@/lib/api-client";

export type FilterType = "text" | "number" | "date" | "select";
export type MetricTone = "blue" | "emerald" | "amber" | "rose";
export type MetricIcon = "activity" | "globe" | "users" | "alert";
export type ChartType = "line" | "bar";

export interface FilterConfig {
  key: string;
  label: string;
  type: FilterType;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
}

export interface MetricCardConfig {
  label: string;
  value: string;
  helper?: string;
  tone: MetricTone;
  icon: MetricIcon;
}

export interface ChartConfig {
  id: string;
  title: string;
  type: ChartType;
  xKey: string;
  yKey: string;
  data: Array<Record<string, string | number>>;
  color?: string;
}

export interface ColumnConfig<T extends DashboardRow> {
  key: string;
  label: string;
  className?: string;
  render: (row: T) => ReactNode;
}

export interface EditFieldConfig<T extends DashboardRow> {
  key: keyof T & string;
  label: string;
  type: FilterType;
}

export interface DatasetConfig<T extends DashboardRow> {
  key: DatasetKey;
  label: string;
  description: string;
  endpoint: string;
  filters: FilterConfig[];
  columns: ColumnConfig<T>[];
  editFields: EditFieldConfig<T>[];
  emptyMessage: string;
  buildMetrics: (rows: T[], total: number) => MetricCardConfig[];
  buildCharts: (rows: T[]) => ChartConfig[];
}

const years = ["2020", "2021", "2022", "2023", "2024"];
const num = (value: number | null | undefined) => value ?? 0;
const fmt = (value: number | null | undefined) => num(value).toLocaleString();
const sum = <T,>(rows: T[], pick: (row: T) => number | null | undefined) =>
  rows.reduce((total, row) => total + num(pick(row)), 0);
const group = <T,>(rows: T[], key: (row: T) => string | null | undefined, value: (row: T) => number | null | undefined) =>
  Array.from(
    rows.reduce((map, row) => {
      const bucket = key(row) || "Unknown";
      map.set(bucket, (map.get(bucket) ?? 0) + num(value(row)));
      return map;
    }, new Map<string, number>()),
  );
const top = (items: Array<[string, number]>, limit = 8) =>
  items.sort((a, b) => b[1] - a[1]).slice(0, limit);

const metric = (
  label: string,
  value: number | string,
  tone: MetricTone,
  icon: MetricIcon,
  helper?: string,
): MetricCardConfig => ({
  label,
  value: typeof value === "number" ? fmt(value) : value,
  tone,
  icon,
  helper,
});

const configs: { [K in DatasetKey]: DatasetConfig<DatasetRecordMap[K]> } = {
  deaths: {
    key: "deaths",
    label: "Global Monthly Deaths",
    description: "Monthly mortality trends across countries, regions, and income groups.",
    endpoint: "/api/deaths",
    filters: [
      { key: "country", label: "Country", type: "text", placeholder: "Search country" },
      {
        key: "year",
        label: "Year",
        type: "select",
        options: years.map((year) => ({ label: year, value: year })),
      },
    ],
    columns: [
      { key: "country", label: "Country", render: (row: CovidDeath) => row.country },
      { key: "countryCode", label: "Code", render: (row) => row.countryCode || "-" },
      { key: "whoRegion", label: "Region", render: (row) => row.whoRegion || "-" },
      { key: "wbIncome", label: "Income", render: (row) => row.wbIncome || "-" },
      { key: "year", label: "Year", render: (row) => row.year },
      { key: "month", label: "Month", render: (row) => row.month },
      { key: "agegroup", label: "Age Group", render: (row) => row.agegroup || "-" },
      { key: "deaths", label: "Deaths", className: "font-semibold text-rose-700", render: (row) => fmt(row.deaths) },
    ],
    editFields: [
      { key: "country", label: "Country", type: "text" },
      { key: "year", label: "Year", type: "number" },
      { key: "month", label: "Month", type: "number" },
      { key: "agegroup", label: "Age Group", type: "text" },
      { key: "deaths", label: "Deaths", type: "number" },
    ],
    emptyMessage: "No monthly deaths matched the active filters.",
    buildMetrics: (rows, total) => {
      const peak = rows.reduce(
        (max, row) => (row.deaths > max.deaths ? row : max),
        rows[0] ?? ({ deaths: 0, country: "N/A" } as CovidDeath),
      );
      return [
        metric("Total Records", total, "blue", "activity"),
        metric("Countries In View", new Set(rows.map((row) => row.country)).size, "emerald", "globe"),
        metric("Average Deaths", rows.length ? Math.round(sum(rows, (row) => row.deaths) / rows.length) : 0, "amber", "users"),
        metric("Peak Country", peak.country || "N/A", "rose", "alert", `${fmt(peak.deaths)} deaths`),
      ];
    },
    buildCharts: (rows) => [
      {
        id: "monthly-deaths",
        title: "Monthly Death Trends",
        type: "line",
        xKey: "month",
        yKey: "deaths",
        color: "#2563eb",
        data: group(rows, (row) => `M${row.month}`, (row) => row.deaths).map(([month, deaths]) => ({ month, deaths })),
      },
      {
        id: "regional-deaths",
        title: "Deaths by WHO Region",
        type: "bar",
        xKey: "region",
        yKey: "deaths",
        color: "#f97316",
        data: top(group(rows, (row) => row.whoRegion, (row) => row.deaths)).map(([region, deaths]) => ({ region, deaths })),
      },
    ],
  },
  trends: {
    key: "trends",
    label: "Country Daily Trends",
    description: "Daily confirmed, death, and recovery movement by country.",
    endpoint: "/api/trends",
    filters: [
      { key: "country", label: "Country", type: "text", placeholder: "Search country" },
      { key: "date", label: "Date", type: "date" },
    ],
    columns: [
      { key: "country", label: "Country", render: (row: CountryTrend) => row.country },
      { key: "date", label: "Date", render: (row) => row.date },
      { key: "confirmed", label: "Confirmed", render: (row) => fmt(row.confirmed) },
      { key: "deaths", label: "Deaths", className: "text-rose-700", render: (row) => fmt(row.deaths) },
      { key: "recovered", label: "Recovered", className: "text-emerald-700", render: (row) => fmt(row.recovered) },
    ],
    editFields: [
      { key: "confirmed", label: "Confirmed", type: "number" },
      { key: "deaths", label: "Deaths", type: "number" },
      { key: "recovered", label: "Recovered", type: "number" },
    ],
    emptyMessage: "No daily trend records matched the active filters.",
    buildMetrics: (rows, total) => [
      metric("Total Records", total, "blue", "activity"),
      metric("Confirmed Cases", sum(rows, (row) => row.confirmed), "amber", "users"),
      metric("Recovered", sum(rows, (row) => row.recovered), "emerald", "globe"),
      metric("Deaths", sum(rows, (row) => row.deaths), "rose", "alert"),
    ],
    buildCharts: (rows) => [
      {
        id: "trend-confirmed",
        title: "Confirmed Cases by Date",
        type: "line",
        xKey: "date",
        yKey: "confirmed",
        color: "#2563eb",
        data: rows.map((row) => ({ date: row.date, confirmed: row.confirmed })),
      },
      {
        id: "trend-recovered",
        title: "Recovered by Date",
        type: "bar",
        xKey: "date",
        yKey: "recovered",
        color: "#10b981",
        data: rows.map((row) => ({ date: row.date, recovered: row.recovered })),
      },
    ],
  },
  daywise: {
    key: "daywise",
    label: "Global Daywise Summary",
    description: "Day-level global totals for confirmed, deaths, recovered, and active cases.",
    endpoint: "/api/daywise",
    filters: [{ key: "date", label: "Date", type: "date" }],
    columns: [
      { key: "date", label: "Date", render: (row: DaywiseSummary) => row.date },
      { key: "confirmed", label: "Confirmed", render: (row) => fmt(row.confirmed) },
      { key: "deaths", label: "Deaths", className: "text-rose-700", render: (row) => fmt(row.deaths) },
      { key: "recovered", label: "Recovered", className: "text-emerald-700", render: (row) => fmt(row.recovered) },
      { key: "active", label: "Active", className: "text-amber-700", render: (row) => fmt(row.active) },
    ],
    editFields: [
      { key: "confirmed", label: "Confirmed", type: "number" },
      { key: "deaths", label: "Deaths", type: "number" },
      { key: "recovered", label: "Recovered", type: "number" },
      { key: "active", label: "Active", type: "number" },
    ],
    emptyMessage: "No daywise summary data is available for the selected filters.",
    buildMetrics: (rows, total) => [
      metric("Total Records", total, "blue", "activity"),
      metric("Confirmed", sum(rows, (row) => row.confirmed), "amber", "users"),
      metric("Recovered", sum(rows, (row) => row.recovered), "emerald", "globe"),
      metric("Active", sum(rows, (row) => row.active), "rose", "alert"),
    ],
    buildCharts: (rows) => [
      {
        id: "daywise-confirmed",
        title: "Confirmed Trend",
        type: "line",
        xKey: "date",
        yKey: "confirmed",
        color: "#2563eb",
        data: rows.map((row) => ({ date: row.date, confirmed: row.confirmed })),
      },
      {
        id: "daywise-active",
        title: "Active Cases",
        type: "bar",
        xKey: "date",
        yKey: "active",
        color: "#f59e0b",
        data: rows.map((row) => ({ date: row.date, active: row.active })),
      },
    ],
  },
  "us-counties": {
    key: "us-counties",
    label: "US County Data",
    description: "County-level U.S. cases and mortality snapshots.",
    endpoint: "/api/us-counties",
    filters: [
      { key: "state", label: "State", type: "text", placeholder: "Search state" },
      { key: "county", label: "County", type: "text", placeholder: "Search county" },
    ],
    columns: [
      { key: "date", label: "Date", render: (row: USCounty) => row.date },
      { key: "county", label: "County", render: (row) => row.county },
      { key: "state", label: "State", render: (row) => row.state },
      { key: "fips", label: "FIPS", render: (row) => row.fips || "-" },
      { key: "cases", label: "Cases", render: (row) => fmt(row.cases) },
      { key: "deaths", label: "Deaths", className: "text-rose-700", render: (row) => fmt(row.deaths) },
    ],
    editFields: [
      { key: "county", label: "County", type: "text" },
      { key: "state", label: "State", type: "text" },
      { key: "cases", label: "Cases", type: "number" },
      { key: "deaths", label: "Deaths", type: "number" },
    ],
    emptyMessage: "No county rows matched the current state or county filters.",
    buildMetrics: (rows, total) => [
      metric("Total Records", total, "blue", "activity"),
      metric("States In View", new Set(rows.map((row) => row.state)).size, "emerald", "globe"),
      metric("Cases", sum(rows, (row) => row.cases), "amber", "users"),
      metric("Deaths", sum(rows, (row) => row.deaths), "rose", "alert"),
    ],
    buildCharts: (rows) => [
      {
        id: "county-cases",
        title: "Top Counties by Cases",
        type: "bar",
        xKey: "county",
        yKey: "cases",
        color: "#2563eb",
        data: top(group(rows, (row) => row.county, (row) => row.cases)).map(([county, cases]) => ({ county, cases })),
      },
      {
        id: "county-deaths",
        title: "Top Counties by Deaths",
        type: "bar",
        xKey: "county",
        yKey: "deaths",
        color: "#ef4444",
        data: top(group(rows, (row) => row.county, (row) => row.deaths)).map(([county, deaths]) => ({ county, deaths })),
      },
    ],
  },
  latest: {
    key: "latest",
    label: "Latest Country Snapshot",
    description: "Latest country-level totals and recent changes.",
    endpoint: "/api/latest",
    filters: [{ key: "country", label: "Country", type: "text", placeholder: "Search country" }],
    columns: [
      { key: "country", label: "Country", render: (row: LatestCountry) => row.country },
      { key: "confirmed", label: "Confirmed", render: (row) => fmt(row.confirmed) },
      { key: "deaths", label: "Deaths", className: "text-rose-700", render: (row) => fmt(row.deaths) },
      { key: "recovered", label: "Recovered", className: "text-emerald-700", render: (row) => fmt(row.recovered) },
      { key: "active", label: "Active", className: "text-amber-700", render: (row) => fmt(row.active) },
      { key: "newCases", label: "New Cases", render: (row) => fmt(row.newCases) },
      { key: "newDeaths", label: "New Deaths", render: (row) => fmt(row.newDeaths) },
    ],
    editFields: [
      { key: "confirmed", label: "Confirmed", type: "number" },
      { key: "deaths", label: "Deaths", type: "number" },
      { key: "recovered", label: "Recovered", type: "number" },
      { key: "active", label: "Active", type: "number" },
    ],
    emptyMessage: "No latest snapshot data matched the selected country filter.",
    buildMetrics: (rows, total) => [
      metric("Total Records", total, "blue", "activity"),
      metric("Confirmed", sum(rows, (row) => row.confirmed), "amber", "users"),
      metric("Recovered", sum(rows, (row) => row.recovered), "emerald", "globe"),
      metric("New Deaths", sum(rows, (row) => row.newDeaths), "rose", "alert"),
    ],
    buildCharts: (rows) => [
      {
        id: "latest-confirmed",
        title: "Top Countries by Confirmed",
        type: "bar",
        xKey: "country",
        yKey: "confirmed",
        color: "#2563eb",
        data: rows.slice(0, 8).map((row) => ({ country: row.country, confirmed: row.confirmed })),
      },
      {
        id: "latest-active",
        title: "Top Countries by Active Cases",
        type: "bar",
        xKey: "country",
        yKey: "active",
        color: "#f59e0b",
        data: rows.slice(0, 8).map((row) => ({ country: row.country, active: row.active })),
      },
    ],
  },
  worldometer: {
    key: "worldometer",
    label: "Worldometer Summary",
    description: "Worldometer-style country snapshots with testing and population context.",
    endpoint: "/api/worldometer",
    filters: [{ key: "country", label: "Country", type: "text", placeholder: "Search country" }],
    columns: [
      { key: "country", label: "Country", render: (row: Worldometer) => row.country },
      { key: "continent", label: "Continent", render: (row) => row.continent || "-" },
      { key: "totalCases", label: "Total Cases", render: (row) => fmt(row.totalCases) },
      { key: "newCases", label: "New Cases", render: (row) => fmt(row.newCases) },
      { key: "totalDeaths", label: "Total Deaths", className: "text-rose-700", render: (row) => fmt(row.totalDeaths) },
      { key: "activeCases", label: "Active", className: "text-amber-700", render: (row) => fmt(row.activeCases) },
      { key: "population", label: "Population", render: (row) => fmt(row.population) },
    ],
    editFields: [
      { key: "totalCases", label: "Total Cases", type: "number" },
      { key: "totalDeaths", label: "Total Deaths", type: "number" },
      { key: "activeCases", label: "Active Cases", type: "number" },
    ],
    emptyMessage: "No worldometer summary rows matched the active filters.",
    buildMetrics: (rows, total) => [
      metric("Total Records", total, "blue", "activity"),
      metric("Total Cases", sum(rows, (row) => row.totalCases), "amber", "users"),
      metric("Total Deaths", sum(rows, (row) => row.totalDeaths), "rose", "alert"),
      metric("Population", sum(rows, (row) => row.population), "emerald", "globe"),
    ],
    buildCharts: (rows) => [
      {
        id: "worldometer-cases",
        title: "Top Countries by Total Cases",
        type: "bar",
        xKey: "country",
        yKey: "totalCases",
        color: "#2563eb",
        data: rows.slice(0, 8).map((row) => ({ country: row.country, totalCases: row.totalCases })),
      },
      {
        id: "worldometer-deaths",
        title: "Top Countries by Total Deaths",
        type: "bar",
        xKey: "country",
        yKey: "totalDeaths",
        color: "#ef4444",
        data: rows.slice(0, 8).map((row) => ({ country: row.country, totalDeaths: row.totalDeaths })),
      },
    ],
  },
};

export const datasetConfigs = configs;

export const datasetOptions = (Object.values(configs) as DatasetConfig<DashboardRow>[]).map(
  ({ key, label }) => ({ value: key, label }),
);

export const createFilterState = (dataset: DatasetKey) =>
  datasetConfigs[dataset].filters.reduce<Record<string, string>>((state, filter) => {
    state[filter.key] = "";
    return state;
  }, {});
