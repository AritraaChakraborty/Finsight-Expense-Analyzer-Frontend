import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Activity,
  BookOpenText,
  ChartNoAxesCombined,
  ChevronDown,
  CircleHelp,
  FileUp,
  Github,
  Home,
  Menu,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/finsight/visuals";
import { getHealth, resetDemo, uploadBankCsv } from "@/lib/api";
import { buildSampleCsv } from "@/lib/sample-csv";
import { useQueryClient } from "@tanstack/react-query";

const publicLinks = [
  { label: "Home", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Transactions", to: "/transactions" },
  { label: "AI Copilot", to: "/copilot" },
  { label: "How It Works", to: "/how-it-works" },
] as const;

const workspaceLinks = [
  { label: "Overview Dashboard", to: "/dashboard", icon: ChartNoAxesCombined },
  { label: "Smart Ledger", to: "/transactions", icon: BookOpenText },
  { label: "AI Copilot", to: "/copilot", icon: MessageSquareText },
  { label: "How It Works", to: "/how-it-works", icon: CircleHelp },
] as const;

export function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <MarketingNavbar />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

function MarketingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="marketing-header">
      <div className="page-width flex h-[68px] items-center justify-between gap-5">
        <Link to="/" aria-label="FinSight AI home" className="shrink-0">
          <BrandMark />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {publicLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              activeOptions={{ exact: true }}
              activeProps={{ className: "nav-link nav-link-active" }}
              inactiveProps={{ className: "nav-link" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild variant="outline" className="h-9 rounded-full border-border bg-surface px-4 text-xs">
            <a href="https://github.com/AritraaChakraborty/Finsight-Expense-Analyzer" target="_blank" rel="noreferrer">
              <Github className="size-3.5" /> GitHub Repo <ArrowUpRight className="size-3.5" />
            </a>
          </Button>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="rounded-full border-border bg-surface lg:hidden"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          title={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X /> : <Menu />}
        </Button>
      </div>
      {menuOpen && (
        <nav className="mobile-nav-panel page-width pb-4 lg:hidden" aria-label="Mobile navigation">
          {publicLinks.map((item) => (
            <Link key={item.label} to={item.to} onClick={() => setMenuOpen(false)} className="mobile-nav-link">
              {item.label}<ArrowRight className="size-3.5" />
            </Link>
          ))}
          <a className="mobile-nav-link" href="https://github.com/AritraaChakraborty/Finsight-Expense-Analyzer" target="_blank" rel="noreferrer">
            GitHub Repo<ArrowUpRight className="size-3.5" />
          </a>
        </nav>
      )}
    </header>
  );
}

export function WorkspaceLayout({
  title,
  transactionCount,
  children,
}: {
  title: string;
  transactionCount: number;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    const ping = async () => {
      try {
        const health = await getHealth();
        if (active) setBackendOnline(health.status === "ok");
      } catch {
        if (active) setBackendOnline(false);
      }
    };
    void ping();
    const timer = window.setInterval(() => void ping(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadBankCsv(file);
      await queryClient.invalidateQueries({ queryKey: ["finsight"] });
      toast.success("Bank statement uploaded", { description: "Your ledger and analytics are up to date." });
    } catch (error) {
      toast.error("Upload failed", { description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const downloadSample = () => {
    const file = new Blob([buildSampleCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "finsight-sample-bank-statement.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Sample statement downloaded");
  };

  const handleReset = async () => {
    if (!window.confirm("Reset the finance workspace to the six-month demo data?")) return;
    setResetting(true);
    try {
      await resetDemo();
      await queryClient.invalidateQueries({ queryKey: ["finsight"] });
      toast.success("Six-month demo data restored");
    } catch (error) {
      toast.error("Demo reset failed", { description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className={`workspace-shell${collapsed ? " is-collapsed" : ""}`}>
      <aside className={`workspace-sidebar${mobileOpen ? " is-open" : ""}`} aria-label="Workspace navigation">
        <div className="workspace-sidebar-head">
          <Link to="/" onClick={() => setMobileOpen(false)} aria-label="FinSight AI home">
            <BrandMark compact={collapsed} />
            {collapsed && <span className="sr-only">FinSight AI</span>}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="sidebar-collapse-button hidden md:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Close menu" title="Close menu" onClick={() => setMobileOpen(false)}>
            <X />
          </Button>
        </div>

        <p className="sidebar-caption workspace-sidebar__label">WORKSPACE</p>
        <nav className="workspace-nav" aria-label="Workspace pages">
          {workspaceLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                activeProps={{ className: "workspace-nav-link is-active" }}
                inactiveProps={{ className: "workspace-nav-link" }}
              >
                <Icon className="size-[17px] shrink-0" />
                <span className="workspace-sidebar__label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="workspace-sidebar-bottom">
          <div className="backend-status" title={backendOnline === false ? "Reconnecting to FastAPI" : "FastAPI health check"}>
            <span className={`status-dot${backendOnline === false ? " status-dot-offline" : ""}`} />
            <span className="workspace-sidebar__label">
              <span className="block text-xs font-medium text-foreground">
                {backendOnline === null ? "Checking service…" : backendOnline ? "FastAPI v2 · Connected" : "Reconnecting…"}
              </span>
              <span className="mt-1 block text-[10px] text-muted-foreground">LIVE BACKEND STATUS</span>
            </span>
          </div>
          <Link to="/" className="workspace-back-link" title={collapsed ? "Back to Home" : undefined}>
            <ArrowLeft className="size-4 shrink-0" />
            <span className="workspace-sidebar__label">Back to Home</span>
          </Link>
        </div>
      </aside>

      {mobileOpen && <button className="workspace-scrim md:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <div className="workspace-main">
        <header className="workspace-toolbar">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-border bg-surface md:hidden"
              aria-label="Open workspace navigation"
              title="Open workspace navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </Button>
            <div className="min-w-0">
              <p className="section-eyebrow hidden sm:block">FINANCIAL WORKSPACE</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-lg font-bold text-foreground sm:text-xl">{title}</h1>
                <span className="transaction-count"><Activity className="size-3" /> {transactionCount.toLocaleString("en-IN")} entries</span>
              </div>
            </div>
          </div>
          <div className="workspace-actions">
            <Button variant="outline" size="sm" className="rounded-full border-border bg-surface" onClick={downloadSample} title="Download a 12-row sample CSV">
              <ArrowDownToLine className="size-4" /><span className="hidden xl:inline">Download Sample CSV</span><span className="xl:hidden">Sample CSV</span>
            </Button>
            <Button size="sm" className="rounded-full" disabled={uploading} onClick={() => fileInput.current?.click()} title="Upload a bank statement CSV">
              {uploading ? <RotateCcw className="size-4 animate-spin" /> : <FileUp className="size-4" />}
              <span className="hidden sm:inline">{uploading ? "Uploading…" : "Upload Bank CSV"}</span>
              <input ref={fileInput} type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => void handleUpload(event)} />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full" disabled={resetting} onClick={() => void handleReset()} title="Reset six-month demo data" aria-label="Reset six-month demo data">
              <RotateCcw className={resetting ? "size-4 animate-spin" : "size-4"} />
            </Button>
          </div>
        </header>
        <main className="workspace-content">{children}</main>
        <SiteFooter compact />
      </div>
    </div>
  );
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={`site-footer${compact ? " site-footer-compact" : ""}`}>
      <div className="page-width footer-grid">
        <div className="footer-brand-cell">
          <Link to="/" aria-label="FinSight AI home"><BrandMark /></Link>
          <p className="mt-4 max-w-sm text-xs leading-6 text-muted-foreground">
            AI-powered expense intelligence, Z-score anomaly detection, 30-day forecasting, and local NLP-to-SQL analytics.
          </p>
          <p className="mt-8 text-[10px] text-muted-foreground">© 2026 FinSight AI · Built by Aritraa Chakraborty</p>
        </div>
        <div className="footer-column">
          <h2 className="footer-heading">Navigation</h2>
          <Link to="/">Home</Link>
          <Link to="/dashboard">Analytics Dashboard</Link>
          <Link to="/transactions">Smart Transaction Ledger</Link>
          <Link to="/copilot">AI Financial Copilot</Link>
          <Link to="/how-it-works">How It Works &amp; FAQ</Link>
          <Link to="/404">404 Preview</Link>
        </div>
        <div className="footer-column">
          <h2 className="footer-heading">Socials</h2>
          <a href="https://github.com/AritraaChakraborty" target="_blank" rel="noreferrer">GitHub <ArrowUpRight className="size-3" /></a>
          <a href="https://www.linkedin.com/in/aritraachakraborty" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight className="size-3" /></a>
          <a href="https://x.com/aritraa14" target="_blank" rel="noreferrer">X (Twitter) <ArrowUpRight className="size-3" /></a>
        </div>
      </div>
    </footer>
  );
}

export function NotFoundPage() {
  return (
    <MarketingLayout>
      <section className="page-width not-found-page">
        <span className="not-found-code gradient-text">404</span>
        <p className="section-eyebrow mt-6">LEDGER ENTRY NOT FOUND</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">This page drifted off the ledger.</h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">The address doesn’t match a FinSight page. Your finances are right where you left them.</p>
        <Button asChild className="mt-7 rounded-full px-5">
          <Link to="/">Return to FinSight Home <ArrowUpRight className="size-4" /></Link>
        </Button>
      </section>
    </MarketingLayout>
  );
}