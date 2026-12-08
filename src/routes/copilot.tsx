import { useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowUp, Check, ChevronDown, Code2, Copy, Database, MessageSquareText, Sparkles, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceLayout } from "@/components/finsight/site-layouts";
import { LoadingPage, RouteError } from "@/components/finsight/visuals";
import { askCopilot, type ChatResponse } from "@/lib/api";
import { analyticsQueryOptions } from "@/lib/queries";

export const Route = createFileRoute("/copilot")({
  loader: ({ context }) => context.queryClient.ensureQueryData(analyticsQueryOptions()),
  pendingComponent: () => <LoadingPage label="Preparing the financial copilot" />,
  errorComponent: (props) => <WorkspaceLayout title="AI Copilot" transactionCount={0}><RouteError {...props} /></WorkspaceLayout>,
  head: () => ({
    meta: [
      { title: "AI Financial Copilot · FinSight AI" },
      { name: "description", content: "Ask plain-English questions about spending and inspect the deterministic SQL behind every response." },
      { property: "og:title", content: "AI Financial Copilot · FinSight AI" },
      { property: "og:description", content: "Ask questions about your spending and inspect the SQL behind each answer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CopilotPage,
});

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  question?: string;
  result?: ChatResponse;
  error?: string;
}

const prompts = [
  "How much did I spend on Swiggy?",
  "What are my top spending categories?",
  "Show unusual expenses",
  "What are my recurring subscriptions?",
  "What was my biggest single expense?",
  "How much do I spend per month?",
  "How can I save money?",
];

function CopilotPage() {
  const { data: analytics } = useSuspenseQuery(analyticsQueryOptions());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const nextId = useRef(0);
  const threadEnd = useRef<HTMLDivElement>(null);

  const sendQuestion = async (value: string) => {
    const clean = value.trim();
    if (!clean || sending) return;
    setQuestion("");
    setSending(true);
    const userId = nextId.current++;
    setMessages((current) => [...current, { id: userId, role: "user", question: clean }]);
    try {
      const result = await askCopilot(clean);
      setMessages((current) => [...current, { id: nextId.current++, role: "assistant", result }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please try another question.";
      setMessages((current) => [...current, { id: nextId.current++, role: "assistant", error: message }]);
      toast.error("The copilot could not answer", { description: message });
    } finally {
      setSending(false);
      window.requestAnimationFrame(() => threadEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendQuestion(question);
  };

  return (
    <WorkspaceLayout title="AI Financial Copilot" transactionCount={analytics.kpis.transaction_count}>
      <div className="workspace-page copilot-page">
        <div className="page-heading-row"><div><p className="section-eyebrow">LOCAL NLP-TO-SQL</p><h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">Ask your money a question.</h2><p className="mt-2 text-sm text-muted-foreground">Get an answer from your ledger, with the query ready to inspect.</p></div><div className="copilot-status"><span className="status-dot" /> NO EXTERNAL API KEYS</div></div>

        <div className="copilot-grid mt-6">
          <aside className="copilot-prompts panel-frame">
            <div className="copilot-panel-heading"><span className="copilot-symbol"><WandSparkles className="size-4" /></span><div><h3 className="text-sm font-semibold text-foreground">Ask a question</h3><p className="mt-1 text-xs text-muted-foreground">Suggested prompts</p></div></div>
            <div className="prompt-list">
              {prompts.map((prompt) => <Button key={prompt} variant="ghost" className="prompt-button" disabled={sending} onClick={() => void sendQuestion(prompt)}><span>{prompt}</span><ArrowUp className="size-3.5 shrink-0 rotate-45" /></Button>)}
            </div>
            <div className="sql-explainer"><div className="flex items-center gap-2 text-primary"><Database className="size-4" /><span className="text-[10px] font-semibold tracking-[0.12em]">HOW IT THINKS</span></div><p className="mt-3 text-xs leading-5 text-muted-foreground">Questions are vectorized with TF-IDF and cosine similarity, then translated into deterministic SQLite queries. No external language model is called.</p><div className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground"><Code2 className="size-3.5" /> Queryable · Local · Auditable</div></div>
          </aside>

          <section className="copilot-chat panel-frame" aria-label="Copilot conversation">
            <div className="copilot-chat-head"><div className="flex items-center gap-2"><span className="copilot-symbol"><MessageSquareText className="size-4" /></span><div><h3 className="text-sm font-semibold text-foreground">Financial Copilot</h3><p className="text-[10px] text-muted-foreground">{messages.length ? `${messages.filter((item) => item.role === "user").length} questions asked` : "Ready to explore your ledger"}</p></div></div><span className="query-mode"><Sparkles className="size-3" /> LOCAL ENGINE</span></div>
            <div className="copilot-thread" aria-live="polite">
              {messages.length === 0 && <div className="copilot-empty"><div className="copilot-empty-icon"><Sparkles className="size-5" /></div><h4 className="mt-4 font-display text-lg font-semibold text-foreground">Your ledger, in plain English.</h4><p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">Choose a prompt or ask about a merchant, a category, a pattern, or a time period.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><span className="example-chip">spending by category</span><span className="example-chip">monthly patterns</span><span className="example-chip">unusual expenses</span></div></div>}
              {messages.map((message) => message.role === "user" ? <div className="user-message" key={message.id}>{message.question}</div> : <AssistantMessage key={message.id} message={message} />)}
              {sending && <div className="typing-indicator"><span /><span /><span /><span className="ml-1 text-xs text-muted-foreground">Querying your ledger…</span></div>}
              <div ref={threadEnd} />
            </div>
            <form className="copilot-input-row" onSubmit={handleSubmit}>
              <Input value={question} onChange={(event) => setQuestion(event.currentTarget.value)} placeholder="Ask a question about your finances…" aria-label="Ask the financial copilot" disabled={sending} className="h-11 border-border bg-background" />
              <Button type="submit" size="icon" className="size-11 rounded-full" disabled={sending || !question.trim()} aria-label="Send question" title="Send question"><ArrowUp className="size-4" /></Button>
            </form>
            <p className="copilot-footnote">Enter to send · Questions are answered from your connected ledger</p>
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  );
}

function AssistantMessage({ message }: { message: ChatMessage }) {
  const [sqlOpen, setSqlOpen] = useState(false);
  const result = message.result;
  const rows = result?.data ?? [];
  const columns = rows[0] ? Object.keys(rows[0]).slice(0, 6) : [];
  const copySql = async () => {
    if (!result?.sql_used) return;
    try {
      await navigator.clipboard.writeText(result.sql_used);
      toast.success("SQL copied");
    } catch {
      toast.error("Could not copy SQL", { description: "Select and copy the query manually." });
    }
  };

  return (
    <article className="assistant-message">
      <div className="assistant-avatar"><Sparkles className="size-3.5" /></div>
      <div className="min-w-0 flex-1">
        <div className="assistant-answer">{message.error ? message.error : renderBold(result?.answer ?? "")}</div>
        {rows.length > 0 && columns.length > 0 && <div className="sql-data-table"><table><thead><tr>{columns.map((column) => <th key={column}>{column.replaceAll("_", " ")}</th>)}</tr></thead><tbody>{rows.slice(0, 8).map((row, rowIndex) => <tr key={`row-${rowIndex}`}>{columns.map((column) => <td key={column}>{String(row[column] ?? "—")}</td>)}</tr>)}</tbody></table></div>}
        {result?.sql_used && <div className="sql-inspector">
          <Button variant="ghost" size="sm" className="sql-toggle" aria-expanded={sqlOpen} onClick={() => setSqlOpen((value) => !value)}><Code2 className="size-3.5" /> View Executed SQL <ChevronDown className={`size-3.5 transition-transform${sqlOpen ? " rotate-180" : ""}`} /></Button>
          {sqlOpen && <div className="sql-code-wrap"><pre className="sql-code">{result.sql_used}</pre><Button variant="ghost" size="icon" className="sql-copy" onClick={() => void copySql()} aria-label="Copy SQL" title="Copy SQL"><Copy className="size-3.5" /></Button></div>}
        </div>}
        <span className="assistant-signal"><Check className="size-3" /> Answer generated from your financial data</span>
      </div>
    </article>
  );
}

function renderBold(text: string) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => part.startsWith("**") && part.endsWith("**")
    ? <strong key={index} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
    : <span key={index}>{part}</span>);
}