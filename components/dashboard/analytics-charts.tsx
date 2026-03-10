import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ChartConfig } from "@/lib/dataset-config";

export function AnalyticsCharts({ charts }: { charts: ChartConfig[] }) {
  const visibleCharts = charts.filter((chart) => chart.data.length > 0);

  if (!visibleCharts.length) {
    return null;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {visibleCharts.map((chart) => (
        <Card key={chart.id} className="border-slate-200/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">{chart.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              {chart.type === "line" ? (
                <LineChart data={chart.data}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey={chart.xKey} stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line dataKey={chart.yKey} dot={false} stroke={chart.color ?? "#2563eb"} strokeWidth={3} type="monotone" />
                </LineChart>
              ) : (
                <BarChart data={chart.data}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey={chart.xKey} stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey={chart.yKey} fill={chart.color ?? "#2563eb"} radius={[8, 8, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
