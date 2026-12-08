import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useSpring } from "framer-motion";
import { ArrowRight, CircleAlert, LoaderCircle, RefreshCw, Sparkles } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <span className="brand-mark" aria-hidden="true">
        <Sparkles className="size-[17px]" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="font-display text-[15px] font-bold tracking-normal text-foreground">
          FinSight <span className="text-primary">AI</span>
        </span>
      )}
    </span>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedRupee({ value, compact = false }: { value: number; compact?: boolean }) {
  const motionValue = useMotionValue(0);
  const [label, setLabel] = useState(formatCurrency(0));

  useMotionValueEvent(motionValue, "change", (current) => {
    setLabel(compact ? formatCompact(current) : formatCurrency(current));
  });

  useEffect(() => {
    const controls = animate(motionValue, Number.isFinite(value) ? value : 0, {
      duration: 1.05,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [motionValue, value]);

  return <motion.span className="tabular-nums">{label}</motion.span>;
}

function formatCompact(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number.isFinite(value) ? value : 0);
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
      <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {description && <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>}
    </div>
  );
}

export function LoadingPage({ label = "Loading your workspace" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-6">
      <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status">
        <LoaderCircle className="size-4 animate-spin text-primary" />
        {label}
      </div>
    </div>
  );
}

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : "The finance service could not be reached.";
  return (
    <section className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
      <span className="mb-4 grid size-12 place-items-center rounded-full border border-secondary/30 bg-secondary/10 text-secondary">
        <CircleAlert className="size-5" />
      </span>
      <p className="section-eyebrow">SERVICE CONNECTION</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-foreground">Your data is still safe.</h1>
      <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{message}</p>
      <Button
        className="mt-6 rounded-full px-5"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        <RefreshCw className="size-4" /> Try again <ArrowRight className="size-4" />
      </Button>
    </section>
  );
}

export function CustomDollarCursor() {
  const x = useMotionValue(-40);
  const y = useMotionValue(-40);
  const springX = useSpring(x, { stiffness: 500, damping: 28 });
  const springY = useSpring(y, { stiffness: 500, damping: 28 });
  const scale = useSpring(1, { stiffness: 500, damping: 28 });
  const rotation = useSpring(0, { stiffness: 500, damping: 28 });
  const hasMoved = useRef(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.body.classList.add("has-dollar-cursor");

    const onMove = (event: PointerEvent) => {
      x.set(event.clientX - 15);
      y.set(event.clientY - 15);
      if (!hasMoved.current) {
        hasMoved.current = true;
        setVisible(true);
      }
      const target = event.target;
      const interactive =
        target instanceof Element &&
        target.closest("a, button, input, select, [role='button'], tr") !== null;
      scale.set(interactive ? 1.45 : 1);
      rotation.set(interactive ? 12 : 0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.body.classList.remove("has-dollar-cursor");
    };
  }, [rotation, scale, x, y]);

  return (
    <motion.div
      className="dollar-cursor"
      aria-hidden="true"
      style={{ x: springX, y: springY, scale, rotate: rotation, opacity: visible ? 1 : 0 }}
    >
      <span>$</span>
    </motion.div>
  );
}