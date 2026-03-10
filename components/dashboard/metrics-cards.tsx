import { Activity, AlertTriangle, Globe2, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { MetricCardConfig } from "@/lib/dataset-config";

const iconMap = {
  activity: Activity,
  alert: AlertTriangle,
  globe: Globe2,
  users: Users,
};

const toneMap = {
  amber: { border: "border-amber-500", icon: "text-amber-600" },
  blue: { border: "border-blue-500", icon: "text-blue-600" },
  emerald: { border: "border-emerald-500", icon: "text-emerald-600" },
  rose: { border: "border-rose-500", icon: "text-rose-600" },
};

export function MetricsCards({ metrics }: { metrics: MetricCardConfig[] }) {
  if (!metrics.length) {
    return null;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = iconMap[metric.icon];
        const tone = toneMap[metric.tone];
        return (
          <Card key={metric.label} className={`border-l-4 ${tone.border}`}>
            <CardContent className="flex items-start justify-between pt-6">
              <div>
                <p className="text-sm text-slate-500">{metric.label}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{metric.value}</p>
                {metric.helper ? <p className="mt-1 text-xs text-slate-500">{metric.helper}</p> : null}
              </div>
              <Icon className={`size-9 ${tone.icon}`} />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
