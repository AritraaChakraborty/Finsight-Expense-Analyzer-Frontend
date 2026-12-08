import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, BrainCircuit, ChevronDown, CircleHelp, Database, FileSpreadsheet, LockKeyhole, ShieldCheck, Sparkles, Target } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/finsight/site-layouts";
import { Reveal, SectionHeading } from "@/components/finsight/visuals";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How FinSight Works · ML Pipeline & FAQ" },
      { name: "description", content: "Learn how FinSight normalizes bank statements, detects spend patterns, forecasts outflow, and learns from category corrections." },
      { property: "og:title", content: "How FinSight Works · ML Pipeline & FAQ" },
      { property: "og:description", content: "A clear look at ingestion, ML inference, active learning, privacy, and the FinSight API." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowItWorksPage,
});

const pipeline = [
  { number: "01", title: "Ingestion & Bank CSV Normalization", description: "Bring in bank and UPI activity as date, narration, and debit amount. FinSight normalizes the statement into a consistent transaction ledger, or seeds six months of realistic demo data.", icon: FileSpreadsheet, marker: "INGESTION" },
  { number: "02", title: "Parallel ML Inference", description: "Multinomial Naive Bayes and TF-IDF classify each narration while Z-score detection, recurring cadence checks, and 30-day linear forecasting analyze the full history.", icon: BrainCircuit, marker: "INFERENCE" },
  { number: "03", title: "Human Feedback & NLP-to-SQL", description: "Correct a category to persist a verified label for retraining. Ask the copilot a question and inspect the deterministic SQLite query used to answer it.", icon: Database, marker: "FEEDBACK LOOP" },
];

const faqs = [
  { question: "What columns does a bank CSV need?", answer: "The sample format uses date, description, and amount. Dates, bank narration, and debit values are normalized into the shared ledger. Download the sample CSV from any workspace page to see the expected shape." },
  { question: "How should I read the confidence score?", answer: "Confidence is the classifier’s estimate for the selected category. High confidence means the narration closely matches patterns the model has learned; a low score is a useful candidate for a manual correction." },
  { question: "How are anomaly thresholds calculated?", answer: "The service applies Z-score statistical outlier detection against transaction history. A flagged transaction is an unusual value relative to its comparison set, not a judgment about whether the purchase was wrong." },
  { question: "What happens when I correct a category?", answer: "FinSight sends the transaction id and corrected category to the feedback endpoint. The ledger updates optimistically, then the service records the human label for active-learning retraining." },
  { question: "Is my financial data sent to an external AI provider?", answer: "The copilot uses the local NLP-to-SQL engine described by the connected service; it does not call an external language-model API. The service processes the connected ledger to provide analytics and answers." },
  { question: "Where can I see the API documentation?", answer: "The FastAPI service publishes interactive documentation at /docs. You can also inspect the service schema at /openapi.json." },
];

function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <MarketingLayout>
      <section className="page-width how-hero">
        <div className="live-badge"><span className="feature-icon feature-icon-small"><Sparkles className="size-3.5" /></span>THE FINANCIAL INTELLIGENCE PIPELINE</div>
        <h1 className="mt-7 max-w-4xl font-display text-4xl font-extrabold leading-[1.08] text-foreground sm:text-6xl">From raw narration to<br /><span className="gradient-text">useful financial signals.</span></h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">Follow a transaction from bank statement to category, anomaly signal, forecast, and an answer you can audit.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button asChild className="rounded-full px-6"><Link to="/dashboard">Open Dashboard <ArrowUpRight className="size-4" /></Link></Button><Button asChild variant="outline" className="rounded-full border-border bg-surface px-6"><Link to="/transactions">Explore Ledger <ArrowUpRight className="size-4" /></Link></Button></div>
      </section>

      <section className="page-width section-space">
        <Reveal><SectionHeading eyebrow="THREE STAGES · ONE FEEDBACK LOOP" title="How FinSight Works" description="Each stage adds context, then human corrections improve the next classification." /></Reveal>
        <div className="pipeline-grid mt-8">
          {pipeline.map((item, index) => {
            const Icon = item.icon;
            return <Reveal key={item.number} delay={index * 0.08} className="pipeline-card panel-frame"><div className="flex items-center justify-between"><span className="pipeline-number">{item.number}</span><Icon className="size-5 text-primary" /></div><p className="mt-5 section-eyebrow">{item.marker}</p><h3 className="mt-2 font-display text-lg font-semibold leading-6 text-foreground">{item.title}</h3><p className="mt-3 text-xs leading-6 text-muted-foreground">{item.description}</p>{index < pipeline.length - 1 && <div className="pipeline-connector"><ArrowDown className="size-3.5" /></div>}</Reveal>;
          })}
        </div>
      </section>

      <section className="page-width section-space">
        <div className="faq-section-head"><div><SectionHeading eyebrow="CLEAR ANSWERS, NO GUESSWORK" title="Frequently Asked Questions" description="The details behind your data, the model signals, and the feedback loop." /></div><span className="faq-help-icon"><CircleHelp className="size-5" /></span></div>
        <div className="faq-grid mt-7">
          {faqs.map((faq, index) => <Reveal key={faq.question} delay={(index % 2) * 0.06} className="faq-item">
            <Button variant="ghost" className="faq-question" aria-expanded={openFaq === index} onClick={() => setOpenFaq((current) => current === index ? null : index)}><span>{faq.question}</span><ChevronDown className={`size-4 shrink-0 text-primary transition-transform${openFaq === index ? " rotate-180" : ""}`} /></Button>
            {openFaq === index && <div className="faq-answer">{faq.answer}</div>}
          </Reveal>)}
        </div>
      </section>

      <section className="page-width section-space pb-16">
        <div className="privacy-strip"><div className="privacy-icon"><ShieldCheck className="size-5" /></div><div><p className="font-semibold text-foreground">Auditable by design</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Review your transaction history, see the model confidence, and open the exact SQL used for a copilot answer.</p></div><LockKeyhole className="ml-auto hidden size-5 shrink-0 text-muted-foreground sm:block" /></div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-7"><div><p className="section-eyebrow">READY TO EXPLORE?</p><p className="mt-2 text-sm text-muted-foreground">Open your data or ask the copilot a question.</p></div><div className="flex gap-2"><Button asChild variant="outline" className="rounded-full border-border bg-surface"><Link to="/copilot">Ask Copilot <ArrowUpRight className="size-4" /></Link></Button><Button asChild className="rounded-full"><Link to="/dashboard">Go to Dashboard <ArrowUpRight className="size-4" /></Link></Button></div></div>
      </section>
    </MarketingLayout>
  );
}