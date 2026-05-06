export function Topbar({ aiConnected }: { aiConnected: boolean }) {
  return (
    <header className="sticky top-0 z-20 backdrop-blur-md bg-bone/70 border-b border-hairline">
      <div className="shell flex items-center justify-between py-5 gap-8">
        <div className="flex items-baseline gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-crimson shadow-[0_0_0_6px_oklch(58%_0.2_18_/_0.12)] animate-pulse" />
          <span className="font-serif text-xl tracking-tighter">
            Safarchii <span className="italic text-plum font-normal">/sa·far·chee/</span>
          </span>
          <span className="hidden sm:inline-block text-[0.68rem] font-mono tracking-widest uppercase text-ink-muted border border-hairline px-2 py-1 rounded-full bg-surface">
            beta · agentic v0.5
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-[0.72rem] font-mono uppercase tracking-[0.1em] text-ink-soft">
          <a href="#how" className="hover:text-ink transition-colors">How it works</a>
          <a href="#trips" className="hover:text-ink transition-colors">Trips</a>
          <a href="#safety" className="hover:text-ink transition-colors">Safety</a>
        </nav>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 border border-hairline rounded-full px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-widest ${
              aiConnected ? "text-jade" : "text-ink-muted"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                aiConnected ? "bg-jade animate-pulse" : "bg-ink-muted"
              }`}
            />
            {aiConnected ? "Groq connected" : "Mock mode"}
          </span>
        </div>
      </div>
    </header>
  );
}
