const API_BASE_URL = 'http://localhost:8080';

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

export interface FetchDeathsParams {
  page: number;
  size: number;
  country?: string;
  year?: number;
}

export async function fetchDeaths(params: FetchDeathsParams): Promise<PageResponse<CovidDeath>> {
  const { page, size, country, year } = params;
  
  const queryParams = new URLSearchParams({
    page: page.toString(),
    size: size.toString(),
  });

  if (country) queryParams.append('country', country);
  if (year) queryParams.append('year', year.toString());

  const response = await fetch(`${API_BASE_URL}/api/deaths?${queryParams}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function fetchTrends(params: { page: number; size: number; country?: string }): Promise<PageResponse<CountryTrend>> {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    size: params.size.toString(),
  });
  if (params.country) queryParams.append('country', params.country);
  
  const response = await fetch(`${API_BASE_URL}/api/trends?${queryParams}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export async function fetchDaywise(params: { page: number; size: number }): Promise<PageResponse<DaywiseSummary>> {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    size: params.size.toString(),
  });
  
  const response = await fetch(`${API_BASE_URL}/api/daywise?${queryParams}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export async function fetchUSCounties(params: { page: number; size: number; state?: string }): Promise<PageResponse<USCounty>> {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    size: params.size.toString(),
  });
  if (params.state) queryParams.append('state', params.state);
  
  const response = await fetch(`${API_BASE_URL}/api/us-counties?${queryParams}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export async function fetchLatest(params: { page: number; size: number; country?: string }): Promise<PageResponse<LatestCountry>> {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    size: params.size.toString(),
  });
  if (params.country) queryParams.append('country', params.country);
  
  const response = await fetch(`${API_BASE_URL}/api/latest?${queryParams}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export async function fetchWorldometer(params: { page: number; size: number; country?: string }): Promise<PageResponse<Worldometer>> {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    size: params.size.toString(),
  });
  if (params.country) queryParams.append('country', params.country);
  
  const response = await fetch(`${API_BASE_URL}/api/worldometer?${queryParams}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export async function deleteRecord(dataset: string, id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/${dataset}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error(`Delete failed: ${response.status}`);
}

export async function updateRecord<T>(dataset: string, id: number, data: Partial<T>): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/api/${dataset}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Update failed: ${response.status}`);
  return response.json();
}
