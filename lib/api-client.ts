export const API_BASE_URL = "http://localhost:8080";

export interface CovidDeath {
  id: number;
  country: string;
  countryCode: string;
  whoRegion: string;
  wbIncome: string;
  year: number;
  month: number;
  agegroup: string;
  deaths: number;
}

export interface CountryTrend {
  id: number;
  country: string;
  date: string;
  confirmed: number;
  deaths: number;
  recovered: number;
}

export interface DaywiseSummary {
  id: number;
  date: string;
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
}

export interface USCounty {
  id: number;
  date: string;
  county: string;
  state: string;
  fips: number;
  cases: number;
  deaths: number;
}

export interface LatestCountry {
  id: number;
  country: string;
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
  newCases: number;
  newDeaths: number;
  newRecovered: number;
  deathsPer100k: number;
  recoveredPer100k: number;
  activePer100k: number;
}

export interface Worldometer {
  id: number;
  country: string;
  continent: string;
  totalCases: number;
  newCases: number;
  totalDeaths: number;
  newDeaths: number;
  totalRecovered: number;
  newRecovered: number;
  activeCases: number;
  seriousCritical: number;
  totalCasesPer1M: number;
  deathsPer1M: number;
  totalTests: number;
  testsPer1M: number;
  population: number;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export type DatasetKey =
  | "deaths"
  | "trends"
  | "daywise"
  | "us-counties"
  | "latest"
  | "worldometer";

export interface DatasetRecordMap {
  deaths: CovidDeath;
  trends: CountryTrend;
  daywise: DaywiseSummary;
  "us-counties": USCounty;
  latest: LatestCountry;
  worldometer: Worldometer;
}

export type DashboardRow = DatasetRecordMap[DatasetKey];

export async function fetchDatasetPage<T>(
  endpoint: string,
  params: Record<string, string | number | undefined>,
): Promise<PageResponse<T>> {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      queryParams.append(key, String(value));
    }
  });

  const response = await fetch(`${API_BASE_URL}${endpoint}?${queryParams}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function deleteRecord(dataset: DatasetKey, id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/${dataset}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Delete failed: ${response.status}`);
  }
}

export async function updateRecord<T>(
  dataset: DatasetKey,
  id: number,
  data: Partial<T>,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/api/${dataset}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Update failed: ${response.status}`);
  }

  return response.json();
}
