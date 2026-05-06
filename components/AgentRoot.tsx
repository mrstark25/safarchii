"use client";

import { useEffect, useRef, useState } from "react";
import { AgentStage } from "./AgentStage";

/** Shared event name — TripComposer and SampleTrips dispatch this to launch a real run. */
export const SAFARCHII_RUN_EVENT = "safarchii:run";

/**
 * AgentRoot owns the single mount point for live agent runs on the page.
 * It listens for CustomEvent("safarchii:run", { detail: { query } }) and mounts
 * AgentStage with that query, scrolling itself into view.
 */
export function AgentRoot() {
  const [run, setRun] = useState<{ query: string; id: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onRun(e: Event) {
      const detail = (e as CustomEvent<{ query?: string }>).detail;
      if (!detail?.query) return;
      setRun({ query: detail.query, id: Date.now() });
      setTimeout(() => {
        rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
    window.addEventListener(SAFARCHII_RUN_EVENT, onRun);
    return () => window.removeEventListener(SAFARCHII_RUN_EVENT, onRun);
  }, []);

  return (
    <div ref={rootRef}>
      {run && (
        <AgentStage key={run.id} query={run.query} runId={run.id} onDone={() => {}} />
      )}
    </div>
  );
}
