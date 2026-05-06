"use client";

import { useEffect, useRef, useState } from "react";
import {
  downloadHtml,
  printAsPdf,
  shareItinerary,
  type ExportPayload,
} from "@/lib/itinerary-export";

interface Props {
  payload: ExportPayload;
}

type Toast = { kind: "ok" | "err"; text: string } | null;

export function ItineraryActions({ payload }: Props) {
  const [toast, setToast] = useState<Toast>(null);
  const [busy, setBusy] = useState<"" | "pdf" | "html" | "share">("");
  const [canShare, setCanShare] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      setCanShare(true);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function flash(t: Toast) {
    setToast(t);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2400);
  }

  async function handlePdf() {
    setBusy("pdf");
    try {
      printAsPdf(payload);
      flash({ kind: "ok", text: "Print dialog opened — choose Save as PDF" });
    } catch {
      flash({ kind: "err", text: "Couldn't open print preview" });
    } finally {
      setBusy("");
    }
  }

  function handleHtml() {
    setBusy("html");
    try {
      downloadHtml(payload);
      flash({ kind: "ok", text: "Itinerary downloaded" });
    } catch {
      flash({ kind: "err", text: "Download failed" });
    } finally {
      setBusy("");
    }
  }

  async function handleShare() {
    setBusy("share");
    try {
      const result = await shareItinerary(payload);
      flash({ kind: result.ok ? "ok" : "err", text: result.message });
    } catch {
      flash({ kind: "err", text: "Share failed" });
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="mt-6 mb-2">
      <div className="flex flex-col md:flex-row md:items-center gap-4 p-5 rounded-2xl bg-surface-raised border border-hairline">
        <div className="flex-1 min-w-0">
          <div className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-muted mb-1">
            Export
          </div>
          <div className="font-serif text-lg leading-tight">
            Take this itinerary anywhere — beautifully laid out, ready to print, share, or save offline.
          </div>
        </div>
        <div className="flex flex-wrap gap-2 md:flex-shrink-0">
          <ActionButton
            label="Download PDF"
            hint="Opens print preview"
            onClick={handlePdf}
            busy={busy === "pdf"}
            icon={<PrinterIcon />}
            primary
          />
          <ActionButton
            label="Download HTML"
            hint="Self-contained file"
            onClick={handleHtml}
            busy={busy === "html"}
            icon={<DownloadIcon />}
          />
          <ActionButton
            label={canShare ? "Share" : "Copy summary"}
            hint={canShare ? "Use device share sheet" : "Plain-text recap"}
            onClick={handleShare}
            busy={busy === "share"}
            icon={canShare ? <ShareIcon /> : <CopyIcon />}
          />
        </div>
      </div>

      <div
        aria-live="polite"
        className={`mt-2 font-mono text-[0.72rem] tracking-wide transition-opacity duration-200 ${
          toast ? "opacity-100" : "opacity-0"
        } ${toast?.kind === "err" ? "text-crimson" : "text-jade"}`}
      >
        {toast?.text ?? " "}
      </div>
    </div>
  );
}

interface BtnProps {
  label: string;
  hint: string;
  onClick: () => void;
  busy: boolean;
  icon: React.ReactNode;
  primary?: boolean;
}

function ActionButton({ label, hint, onClick, busy, icon, primary }: BtnProps) {
  const base =
    "group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all disabled:opacity-60 disabled:cursor-wait";
  const styles = primary
    ? "bg-plum text-bone border-plum hover:bg-ink hover:border-ink"
    : "bg-bone text-ink border-hairline hover:border-plum/50 hover:bg-bone-warm";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={`${base} ${styles}`}
      title={hint}
      aria-label={`${label} — ${hint}`}
    >
      <span className="opacity-80 group-hover:opacity-100 transition-opacity">{icon}</span>
      <span>{busy ? "…" : label}</span>
    </button>
  );
}

function PrinterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 9V3h12v6" />
      <rect x="4" y="9" width="16" height="9" rx="2" />
      <path d="M6 14h12v7H6z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v13" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v13" />
      <path d="m7 8 5-5 5 5" />
      <path d="M5 21h14" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}
