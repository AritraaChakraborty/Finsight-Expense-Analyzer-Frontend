import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { WorkspaceLayout } from "@/components/finsight/site-layouts";
import { LoadingPage, RouteError, SectionHeading } from "@/components/finsight/visuals";
import { submitFeedback, type Transaction } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { analyticsQueryOptions, transactionsQueryOptions } from "@/lib/queries";
import { updateTransactionCategory } from "@/lib/transactions";

export const Route = createFileRoute("/transactions")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(transactionsQueryOptions()),
      context.queryClient.ensureQueryData(analyticsQueryOptions()),
    ]);
  },
  pendingComponent: () => <LoadingPage label="Opening your transaction ledger" />,
  errorComponent: (props) => <WorkspaceLayout title="Smart Ledger" transactionCount={0}><RouteError {...props} /></WorkspaceLayout>,
  head: () => ({
    meta: [
      { title: "Smart Transaction Ledger · FinSight AI" },
      { name: "description", content: "Search, filter, and correct transaction categories to retrain the FinSight expense classifier." },
      { property: "og:title", content: "Smart Transaction Ledger · FinSight AI" },
      { property: "og:description", content: "Search, filter, and correct transaction categories in your live ledger." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TransactionsPage,
});

const categories = ["Food & Dining", "Transport", "Groceries", "Shopping", "Subscriptions", "Utilities & Bills", "Health", "Entertainment"];
const filters = ["All", ...categories];

function TransactionsPage() {
  const { data: transactions } = useSuspenseQuery(transactionsQueryOptions());
  const { data: analytics } = useSuspenseQuery(analyticsQueryOptions());
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [anomaliesOnly, setAnomaliesOnly] = useState(false);
  const [recurringOnly, setRecurringOnly] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const filtered = useMemo(() => transactions.filter((item) => {
    const matchesText = item.description.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    return matchesText && matchesCategory && (!anomaliesOnly || item.is_anomaly) && (!recurringOnly || item.is_recurring);
  }), [transactions, search, category, anomaliesOnly, recurringOnly]);

  const updateCategory = async (transaction: Transaction, correctedCategory: string) => {
    const key = ["finsight", "transactions"];
    const previous = queryClient.getQueryData<Transaction[]>(key);
    if (!previous || transaction.category === correctedCategory) return;
    setUpdatingId(transaction.id);
    queryClient.setQueryData<Transaction[]>(key, updateTransactionCategory(previous, transaction.id, correctedCategory));
    try {
      await submitFeedback(transaction.id, correctedCategory);
      toast.success("Category updated & ML Classifier retrained!");
      await queryClient.invalidateQueries({ queryKey: ["finsight", "analytics"] });
    } catch (error) {
      queryClient.setQueryData(key, previous);
      toast.error("Could not retrain the classifier", { description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <WorkspaceLayout title="Smart Ledger" transactionCount={analytics.kpis.transaction_count}>
      <div className="workspace-page">
        <div className="page-heading-row">
          <SectionHeading eyebrow="ACTIVE-LEARNING LEDGER" title="Every transaction, in context." description="Filter your bank activity, spot model signals, and correct labels to improve future categorization." />
          <div className="ledger-summary"><span className="ledger-summary-icon"><Sparkles className="size-4" /></span><span><strong>{filtered.length.toLocaleString("en-IN")}</strong><small>visible entries</small></span></div>
        </div>

        <section className="ledger-controls panel-frame mt-6" aria-label="Transaction filters">
          <div className="ledger-search-row">
            <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder="Search a merchant or narration…" aria-label="Search transactions" className="h-10 border-border bg-background pl-10" /></div>
            <div className="filter-indicator"><SlidersHorizontal className="size-4" /><span>FILTERS</span></div>
          </div>
          <div className="category-filter-row" role="group" aria-label="Filter by category">
            {filters.map((item) => <Button key={item} variant={category === item ? "secondary" : "ghost"} size="sm" className="rounded-full" onClick={() => setCategory(item)}>{item}</Button>)}
          </div>
          <div className="quick-filter-row">
            <label className="quick-filter"><Switch checked={anomaliesOnly} onCheckedChange={setAnomaliesOnly} /><span>Anomalies Only</span><span className="quick-filter-count">{transactions.filter((item) => item.is_anomaly).length}</span></label>
            <label className="quick-filter"><Switch checked={recurringOnly} onCheckedChange={setRecurringOnly} /><span>Recurring Only</span><span className="quick-filter-count">{transactions.filter((item) => item.is_recurring).length}</span></label>
          </div>
        </section>

        <section className="ledger-table-wrap panel-frame mt-5" aria-label="Transaction results">
          <div className="ledger-table-heading"><div><p className="section-eyebrow">TRANSACTION HISTORY</p><h2 className="mt-1 text-sm font-semibold text-foreground">Smart transaction ledger</h2></div><span className="font-mono text-[10px] text-muted-foreground">{filtered.length.toLocaleString("en-IN")} RESULTS</span></div>
          <div className="overflow-x-auto">
            <table className="ledger-table">
              <thead><tr><th>Date</th><th>Merchant / Description</th><th className="text-right">Amount</th><th>ML Confidence</th><th>Category · Train Model</th></tr></thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(item.date)}</td>
                    <td className="min-w-[260px]"><div className="flex flex-wrap items-center gap-2"><span className="max-w-[360px] truncate text-xs font-medium text-foreground">{item.description}</span>{item.is_anomaly && <span className="spike-badge">SPIKE</span>}{item.is_recurring && <span className="recurring-badge">RECURRING</span>}</div><span className="mt-1 block text-[10px] text-muted-foreground">Reference #{item.id}</span></td>
                    <td className="whitespace-nowrap text-right font-mono text-xs font-medium tabular-nums text-foreground">{formatCurrency(item.amount)}</td>
                    <td><span className={`confidence-pill${item.confidence >= 0.8 ? " confidence-high" : " confidence-medium"}`}>{Math.round(item.confidence * 100)}%</span></td>
                    <td><select className="category-select" value={item.category} aria-label={`Train category for ${item.description}`} disabled={updatingId === item.id} onChange={(event) => void updateCategory(item, event.currentTarget.value)}><option value={item.category}>{item.category}</option>{categories.filter((option) => option !== item.category).map((option) => <option value={option} key={option}>{option}</option>)}</select></td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={5} className="empty-table-cell">No transactions match these filters.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <p className="mt-3 text-xs text-muted-foreground">Correct a category to feed a human-verified label back into the classifier.</p>
      </div>
    </WorkspaceLayout>
  );
}