import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ArrowUpRight, BrainCircuit, ChartNoAxesCombined, CircleAlert, Database, Sparkles, Target, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SpendingAreaChart } from "@/components/finsight/charts";
import { MarketingLayout } from "@/components/finsight/site-layouts";
import { AnimatedRupee, LoadingPage, Reveal, RouteError, SectionHeading } from "@/components/finsight/visuals";
import { analyticsQueryOptions } from "@/lib/queries";
import { formatCurrency } from "@/lib/format";
import type { AnalyticsResponse } from "@/lib/api";
import { NotFoundPage } from "@/components/finsight/site-layouts";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(analyticsQueryOptions()),
  pendingComponent: () => <MarketingLayout><LoadingPage label="Connecting to your finance data" /></MarketingLayout>,
  errorComponent: (props) => <MarketingLayout><RouteError {...props} /></MarketingLayout>,
  notFoundComponent: NotFoundPage,
  head: () => ({
    meta: [
      { title: "FinSight AI — Full command of your personal finances" },
      { name: "description", content: "Explore live expense analytics, anomaly detection, forecasting, and a local NLP-to-SQL financial copilot." },
      { property: "og:title", content: "FinSight AI — Full command of your personal finances" },
      { property: "og:description", content: "Live expense analytics, anomaly detection, forecasting, and an auditable financial copilot." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data } = useSuspenseQuery(analyticsQueryOptions());
  const highlights = [
    { title: "Active Learning Loop", detail: "Correct a label in the ledger and feed the model with a human-verified example.", icon: BrainCircuit },
    { title: "Zero-LLM Local SQL Copilot", detail: "Translate everyday questions into deterministic queries you can inspect.", icon: Database },
    { title: "Serverless FastAPI + SQLite", detail: "A lean architecture for analytics, classification, and forecasting.", icon: Sparkles },
  ];
  const [activeHighlight, setActiveHighlight] = useState(0);
  const currentHighlight = highlights[activeHighlight];
  const HighlightIcon = currentHighlight?.icon ?? Sparkles;

  return (
    <MarketingLayout>
      <div className="hero-halo" />
      <section className="page-width home-hero">
        <div className="live-badge"><span className="status-dot" />FastAPI v2 + Local NLP-to-SQL Engine Live</div>
        <h1 className="mt-7 max-w-4xl font-display text-4xl font-extrabold leading-[1.08] text-foreground sm:text-6xl">
          Gain Full Command of<br /><span className="gradient-text">Your Personal Finances</span>
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          Automated expense categorization, Z-score outlier spike detection, 30-day spend forecasting, and a zero-cost NLP-to-SQL financial copilot.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-full px-6">
            <Link to="/dashboard">Launch Dashboard <ArrowUpRight className="size-4" /></Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full border-border bg-surface px-6">
            <Link to="/copilot">Ask AI Copilot <ArrowUpRight className="size-4" /></Link>
          </Button>
        </div>
        <LivePreview data={data} />
      </section>

      <section className="page-width section-space">
        <Reveal>
          <SectionHeading eyebrow="BUILT FOR SPENDING CLARITY" title="Why FinSight Stands Out?" description="Thoughtfully designed intelligence, from the first transaction to the next forecast." align="center" />
        </Reveal>
        <div className="feature-grid mt-8">
          {[
            { title: "TF-IDF + Naive Bayes Classifier", body: "Categorizes messy UPI and bank narrations across eight spending categories with active-learning retraining.", icon: BrainCircuit },
            { title: "Z-Score Outlier Detection", body: "Surfaces unusual spending spikes before they derail your monthly budget.", icon: CircleAlert },
            { title: "30-Day Spend Forecasting", body: "Projects expected outflow in Rupees from historical daily velocity.", icon: ChartNoAxesCombined },
            { title: "Local NLP-to-SQL Copilot", body: "Ask questions in plain English and inspect the SQLite query behind every answer.", icon: Target },
          ].map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 0.06} className="feature-cell">
                <span className="feature-icon"><Icon className="size-4" /></span>
                <h3 className="mt-5 text-sm font-semibold leading-5 text-foreground">{feature.title}</h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{feature.body}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="page-width section-space">
        <div className="merchant-split panel-frame">
          <div className="p-6 sm:p-8">
            <p className="section-eyebrow">ONE CLEAN LEDGER</p>
            <h2 className="mt-3 max-w-md font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl">All Your Expenses,<br />One Platform</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">Normalize bank and UPI statements into one clear view with date, narration, and debit amount in a simple CSV.</p>
            <Button asChild variant="link" className="mt-5 h-auto p-0 text-primary">
              <Link to="/transactions">Explore Smart Ledger <ArrowUpRight className="size-4" /></Link>
            </Button>
          </div>
          <div className="merchant-marquee" aria-label="Supported merchant examples">
            <div className="ticker-track">
              {[0, 1].map((repeat) => (
                <div className="ticker-group" key={repeat} aria-hidden={repeat === 1}>
                  {merchantPills.map((merchant) => (
                    <span className="merchant-pill" key={`${repeat}-${merchant.name}`}>
                      <span className="merchant-dot" />
                      <span><strong>{merchant.name}</strong><small>{merchant.category}</small></span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-width section-space">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="A THREE-STEP PIPELINE" title="How FinSight Works" description="A practical loop: bring in transactions, let the models find patterns, and keep improving the signal." />
          <Button asChild variant="link" className="h-auto p-0 text-primary">
            <Link to="/how-it-works">See Full Pipeline &amp; FAQ <ArrowUpRight className="size-4" /></Link>
          </Button>
        </div>
        <div className="steps-grid mt-8">
          {[
            { step: "01", title: "Upload or Load Demo", text: "Import a bank statement or start with six months of sample data.", icon: Upload },
            { step: "02", title: "Models Analyze & Forecast", text: "Classification, outlier detection, recurring cadence, and trend projection run together.", icon: ChartNoAxesCombined },
            { step: "03", title: "Retrain & Query", text: "Correct labels in the ledger, then ask the copilot questions about your spend.", icon: BrainCircuit },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal className="step-cell" key={item.step} delay={index * 0.08}>
                <div className="flex items-center justify-between">
                  <span className="step-number">{item.step}</span><Icon className="size-4 text-primary" />
                </div>
                <h3 className="mt-5 text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.text}</p>
              </Reveal>
            );
          })}
        </div>
        <div className="highlight-card mt-5">
          <div className="highlight-copy">
            <span className="feature-icon"><HighlightIcon className="size-4" /></span>
            <div>
              <p className="section-eyebrow">ENGINEERING HIGHLIGHT · {activeHighlight + 1}/3</p>
              <h3 className="mt-2 font-display text-lg font-semibold text-foreground">{currentHighlight?.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{currentHighlight?.detail}</p>
            </div>
          </div>
          <div className="highlight-controls">
            <Button variant="ghost" className="rounded-full" onClick={() => setActiveHighlight((value) => (value + highlights.length - 1) % highlights.length)}>
              <ArrowLeft className="size-4" /> Previous
            </Button>
            <Button variant="ghost" className="rounded-full" onClick={() => setActiveHighlight((value) => (value + 1) % highlights.length)}>
              Next <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      <section className="page-width section-space pb-16">
        <div className="closing-cta">
          <p className="section-eyebrow">YOUR MONEY, IN FOCUS</p>
          <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold leading-tight text-foreground sm:text-4xl">Ready to gain full control of your <span className="gradient-text">expense analytics?</span></h2>
          <p className="mt-3 text-sm text-muted-foreground">Your live workspace is ready when you are.</p>
          <Button asChild className="mt-6 rounded-full px-6">
            <Link to="/dashboard">Get Started Now <ArrowUpRight className="size-4" /></Link>
          </Button>
        </div>
      </section>
    </MarketingLayout>
  );
}

function LivePreview({ data }: { data: AnalyticsResponse }) {
  const chartData = data.monthly_trend.map((item) => ({ label: item.month, value: item.amount }));
  return (
    <Reveal className="live-preview-wrap">
      <div className="live-preview panel-frame">
        <div className="preview-toolbar">
          <div className="flex items-center gap-2"><span className="preview-window-dots"><i /><i /><i /></span><span className="text-[10px] text-muted-foreground">LIVE FINANCIAL SNAPSHOT</span></div>
          <span className="live-label"><span className="status-dot" /> LIVE DATA</span>
        </div>
        <div className="preview-grid">
          <div className="preview-stats">
            <div><p className="metric-label">TOTAL SPEND</p><p className="preview-value"><AnimatedRupee value={data.kpis.total_spend} compact /></p><p className="metric-foot">{data.kpis.transaction_count.toLocaleString("en-IN")} entries analyzed</p></div>
            <div><p className="metric-label">NEXT 30-DAY FORECAST</p><p className="preview-value"><AnimatedRupee value={data.kpis.projected_next_30d} compact /></p><p className="metric-foot text-primary">Linear trend projection</p></div>
            <div><p className="metric-label">FLAGGED SPIKES</p><p className="preview-value text-secondary">{data.kpis.anomaly_count.toLocaleString("en-IN")}</p><p className="metric-foot">Z-score outliers</p></div>
          </div>
          <div className="preview-chart">
            <div className="mb-1 flex items-center justify-between"><span className="metric-label">MONTHLY TREND</span><span className="font-mono text-[10px] text-muted-foreground">₹ / month</span></div>
            <SpendingAreaChart data={chartData} height={180} compact />
          </div>
          <div className="preview-categories">
            <p className="metric-label">TOP CATEGORIES</p>
            {data.category_breakdown.slice(0, 3).map((item, index) => (
              <div className="preview-category-row" key={item.category}>
                <span className={`category-dot category-dot-${index + 1}`} />
                <span className="min-w-0 flex-1 truncate text-xs text-foreground">{item.category}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{formatCurrency(item.amount)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="preview-footer">
          <span className="text-[11px] text-muted-foreground">{data.empty ? "Waiting for your first statement" : "Your interactive finance workspace"}</span>
          <Button asChild variant="link" className="h-auto p-0 text-primary">
            <Link to="/dashboard">Open Full Interactive Workspace <ArrowUpRight className="size-4" /></Link>
          </Button>
        </div>
      </div>
    </Reveal>
  );
}

const merchantPills = [
  { name: "Swiggy", category: "Food & Dining" }, { name: "Zomato", category: "Food & Dining" },
  { name: "Uber", category: "Transport" }, { name: "Blinkit", category: "Groceries" },
  { name: "Zepto", category: "Groceries" }, { name: "Amazon", category: "Shopping" },
  { name: "Flipkart", category: "Shopping" }, { name: "Netflix", category: "Subscriptions" },
  { name: "Spotify", category: "Subscriptions" }, { name: "IRCTC", category: "Transport" },
  { name: "Jio Fiber", category: "Utilities" }, { name: "Apollo Pharmacy", category: "Health" },
];