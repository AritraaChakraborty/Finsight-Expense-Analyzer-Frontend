import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCompactCurrency, formatCurrency, formatMonth } from "@/lib/format";

export interface TrendPoint {
  label: string;
  value: number;
}

const chartColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
];

export function SpendingAreaChart({
  data,
  height = 280,
  compact = false,
}: {
  data: TrendPoint[];
  height?: number;
  compact?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={height} minWidth={0}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={compact ? "home-area-fill" : "finance-area-fill"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.34} />
            <stop offset="100%" stopColor="var(--secondary)" stopOpacity={0.015} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--grid-line)" vertical={false} />
        <XAxis
          dataKey="label"
          tickFormatter={(value: string) => formatMonth(value)}
          axisLine={false}
          tickLine={false}
          minTickGap={24}
          tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
        />
        <YAxis
          width={compact ? 36 : 52}
          tickFormatter={(value: number) => formatCompactCurrency(value)}
          axisLine={false}
          tickLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
        />
        <Tooltip
          cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4" }}
          content={({ active, payload, label }) => {
            const value = payload?.[0]?.value;
            if (!active || typeof value !== "number") return null;
            return (
              <div className="chart-tooltip">
                <p className="text-[11px] text-muted-foreground">{formatMonth(String(label ?? ""))}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-foreground">{formatCurrency(value)}</p>
              </div>
            );
          }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="var(--primary)"
          strokeWidth={2.2}
          fill={`url(#${compact ? "home-area-fill" : "finance-area-fill"})`}
          activeDot={{ r: 4, fill: "var(--primary)", stroke: "var(--background)", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function SpendingDonut({
  data,
  total,
}: {
  data: Array<{ category: string; amount: number }>;
  total: number;
}) {
  return (
    <div className="relative h-[244px] w-full">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <PieChart>
          <Pie data={data} dataKey="amount" nameKey="category" innerRadius={67} outerRadius={94} paddingAngle={3} stroke="none">
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={chartColors[index % chartColors.length] ?? chartColors[0]} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              const entry = payload?.[0];
              if (!active || !entry || typeof entry.value !== "number") return null;
              return (
                <div className="chart-tooltip">
                  <p className="text-[11px] text-muted-foreground">{String(entry.name ?? "Category")}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-foreground">{formatCurrency(entry.value)}</p>
                </div>
              );
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Total spend</span>
        <span className="mt-1 font-mono text-sm font-semibold tabular-nums text-foreground">{formatCompactCurrency(total)}</span>
      </div>
    </div>
  );
}