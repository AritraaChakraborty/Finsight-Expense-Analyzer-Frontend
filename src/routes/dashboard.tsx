import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Activity, ArrowDownRight, ArrowUpRight, CircleAlert, Repeat2, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SpendingAreaChart, SpendingDonut } from "@/components/finsight/charts";
import { WorkspaceLayout } from "@/components/finsight/site-layouts";
import { AnimatedRupee, LoadingPage, Reveal, RouteError, SectionHeading } from "@/components/finsight/visuals";
import { analyticsQueryOptions } from "@/lib/queries";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import type { AnalyticsResponse } from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(analyticsQueryOptions()),
  pendingComponent: () => <LoadingPage />,
  errorComponent: (props) => <WorkspaceLayout title="Overview Dashboard" transactionCount={0}><RouteError {...props} /></WorkspaceLayout>,
  head: () => ({
    meta: [
      { title: "Analytics Dashboard · FinSight AI" },
      { name: "description", content: "Review live spending totals, monthly trends, AI forecasts, category mix, anomalies, and recurring subscriptions." },
      { property: "og:title", content: "Analytics Dashboard · FinSight AI" },
      { property: "og:description", content: "Live spending totals, forecasts, anomaly signals, and category analysis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data } = useSuspenseQuery(analyticsQueryOptions());
  const [chartMode, setChartMode] = useState<"trend" | "forecast">("trend");
  const chartData = chartMode === "trend"
    ? data.monthly_trend.map((item) => ({ label: item.month, value: item.amount }))
    : data.forecast_series.map((item) => ({
        label: item.date,
        value: item.predicted_spend ?? item.amount ?? item.spend ?? 0,
      }));
  const totalCategorySpend = data.category_breakdown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <WorkspaceLayout title="Overview Dashboard" transactionCount={data.kpis.transaction_count}>
      <div className="workspace-page">
        <div className="page-heading-row">
          <div>
            <p className="section-eyebrow">LIVE ANALYTICS · DECEMBER 2026</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">Your money, in focus.</h2>
            <p className="mt-2 text-sm text-muted-foreground">A current view of recorded spend and what may come next.</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs text-muted-foreground sm:flex"><Activity className="size-3.5 text-positive" /> Data synced with FastAPI</div>
        </div>

        <div className="kpi-grid mt-7">
          <KpiCard label="Total Recorded Spend" value={data.kpis.total_spend} subtitle={`${data.kpis.transaction_count.toLocaleString("en-IN")} transactions analyzed`} icon={TrendingUp} trend="All recorded debits" />
          <KpiCard label="Next 30-Day AI Forecast" value={data.kpis.projected_next_30d} subtitle="Linear trend projection" icon={ArrowUpRight} trend="Projection" accent="primary" />
          <KpiCard label="Average Transaction" value={data.kpis.avg_transaction} subtitle="Per debit entry" icon={ArrowDownRight} trend="Transaction average" />
          <Reveal className="kpi-card">
            <div className="flex items-start justify-between gap-2"><div><p className="metric-label">FLAGGED ANOMALIES</p><p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-secondary">{data.kpis.anomaly_count.toLocaleString("en-IN")}</p></div><span className="kpi-icon kpi-icon-pink"><CircleAlert className="size-4" /></span></div>
            <div className="mt-5 flex items-center justify-between gap-2"><span className="text-xs text-muted-foreground">Z-Score Outliers</span><span className="alert-pill">Review</span></div>
          </Reveal>
        </div>

        <div className="dashboard-chart-grid mt-6">
          <Reveal className="panel-frame dashboard-chart-panel">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><p className="section-eyebrow">SPENDING VELOCITY</p><h3 className="mt-2 font-display text-lg font-semibold text-foreground">Monthly Spend &amp; AI Forecast</h3></div>
              <div className="segmented-control" role="group" aria-label="Chart data range">
                <Button variant={chartMode === "trend" ? "secondary" : "ghost"} size="sm" className="rounded-full" onClick={() => setChartMode("trend")}>6-Month Trend</Button>
                <Button variant={chartMode === "forecast" ? "secondary" : "ghost"} size="sm" className="rounded-full" onClick={() => setChartMode("forecast")}>30-Day Forecast</Button>
              </div>
            </div>
            <div className="mt-5"><SpendingAreaChart data={chartData} height={292} /></div>
            <div className="chart-legend"><span className="chart-legend-dot" /> {chartMode === "trend" ? "Recorded monthly spend" : "Predicted daily outflow"}<span className="ml-auto font-mono text-[10px] text-muted-foreground">INR · {chartMode === "trend" ? "MONTHLY" : "DAILY"}</span></div>
          </Reveal>

          <Reveal className="panel-frame dashboard-donut-panel" delay={0.06}>
            <div><p className="section-eyebrow">CATEGORY MIX</p><h3 className="mt-2 font-display text-lg font-semibold text-foreground">Spending by Category</h3></div>
            <SpendingDonut data={data.category_breakdown} total={totalCategorySpend} />
            <div className="category-breakdown">
              {data.category_breakdown.map((item, index) => {
                const percent = totalCategorySpend > 0 ? (item.amount / totalCategorySpend) * 100 : 0;
                return (
                  <div className="category-breakdown-row" key={item.category}>
                    <div className="flex min-w-0 items-center gap-2"><span className={`category-dot category-dot-${(index % 4) + 1}`} /><span className="truncate text-xs text-foreground">{item.category}</span></div>
                    <div className="min-w-[118px] text-right"><span className="font-mono text-[10px] text-muted-foreground">{percent.toFixed(1)}%</span><div className="category-progress"><span style={{ width: `${percent}%` }} /></div></div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>

        <div className="mt-8"><SectionHeading eyebrow="SIGNALS FROM YOUR LEDGER" title="AI Insights" description="Patterns the models have surfaced in your transaction history." /></div>
        <div className="insights-grid mt-5">
          <Reveal className="panel-frame insight-panel">
            <div className="flex items-center justify-between gap-4"><div><p className="section-eyebrow">Z-SCORE OUTLIERS</p><h3 className="mt-2 font-display text-base font-semibold text-foreground">Unusual Spending Spikes</h3></div><span className="insight-count">{data.anomalies.length}</span></div>
            <div className="insight-list">
              {data.anomalies.slice(0, 5).map((item) => (
                <div className="insight-row" key={`${item.id}-${item.date}`}>
                  <span className="insight-alert-icon"><CircleAlert className="size-4" /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium text-foreground">{item.description}</p><p className="mt-1 text-[10px] text-muted-foreground">{formatDate(item.date)} <span className="mx-1.5">·</span>{item.category}</p></div>
                  <span className="font-mono text-xs font-medium tabular-nums text-foreground">{formatCurrency(item.amount)}</span>
                </div>
              ))}
              {data.anomalies.length === 0 && <p className="empty-inline">No unusual expenses were flagged.</p>}
            </div>
          </Reveal>
          <Reveal className="panel-frame insight-panel" delay={0.07}>
            <div className="flex items-center justify-between gap-4"><div><p className="section-eyebrow">RECURRING CADENCE</p><h3 className="mt-2 font-display text-base font-semibold text-foreground">Monthly Subscriptions</h3></div><span className="subscription-icon"><Repeat2 className="size-4" /></span></div>
            <div className="insight-list">
              {data.subscriptions.slice(0, 5).map((item) => (
                <div className="insight-row" key={`${item.description}-${item.category}`}>
                  <span className="subscription-icon subscription-icon-small"><Repeat2 className="size-3.5" /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium text-foreground">{item.description}</p><p className="mt-1 text-[10px] text-muted-foreground">{item.category}</p></div>
                  <span className="text-right"><span className="block font-mono text-xs font-medium tabular-nums text-foreground">{formatCurrency(item.monthly_cost)}</span><span className="text-[10px] text-muted-foreground">per month</span></span>
                </div>
              ))}
              {data.subscriptions.length === 0 && <p className="empty-inline">No recurring subscriptions detected yet.</p>}
            </div>
          </Reveal>
        </div>
      </div>
    </WorkspaceLayout>
  );
}

function KpiCard({
  label,
  value,
  subtitle,
  icon: Icon,
  trend,
  accent,
}: {
  label: string;
  value: number;
  subtitle: string;
  icon: typeof TrendingUp;
  trend: string;
  accent?: "primary";
}) {
  return (
    <Reveal className="kpi-card">
      <div className="flex items-start justify-between gap-2"><div><p className="metric-label">{label}</p><p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-foreground"><AnimatedRupee value={value} compact /></p></div><span className={`kpi-icon${accent === "primary" ? " kpi-icon-blue" : ""}`}><Icon className="size-4" /></span></div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{subtitle}</span><span className="text-[10px] text-muted-foreground">{trend}</span></div>
    </Reveal>
  );
}

export function dashboardTrend(data: AnalyticsResponse) {
  return data.monthly_trend.map((item) => ({ label: formatMonth(item.month), value: item.amount }));
}