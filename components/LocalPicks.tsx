import type { LocalPick } from "@/lib/types";

interface Props {
  picks: LocalPick[];
  aiSourced: boolean;
}

export function LocalPicks({ picks, aiSourced }: Props) {
  if (!picks.length) return null;
  return (
    <section className="mb-24 md:mb-32">
      <SectionHead
        eyebrow={`Curation${aiSourced ? " · live" : ""}`}
        title={<>Only <span className="italic-accent">worth-it</span> food and spots</>}
        meta={aiSourced ? "Fresh from Llama · expect minor drift" : "Filtered from 1,840 reviews + local guides"}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {picks.map((p, i) => (
          <article
            key={i}
            className="group p-5 rounded-2xl bg-surface-raised border border-hairline transition-all hover:border-plum hover:-translate-y-0.5 hover:shadow-raised"
          >
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-crimson mb-2">
              {p.cat}
            </div>
            <h4 className="font-serif text-xl mb-2 leading-tight">{p.title}</h4>
            <p className="text-sm text-ink-soft leading-relaxed">{p.blurb}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  meta,
}: {
  eyebrow: string;
  title: React.ReactNode;
  meta?: string;
}) {
  return (
    <div className="flex justify-between items-end gap-5 mb-8 pb-5 border-b border-hairline">
      <div>
        <div className="eyebrow mb-2">{eyebrow}</div>
        <h2 className="display text-3xl md:text-5xl">{title}</h2>
      </div>
      {meta && (
        <div className="hidden md:block font-mono text-xs text-ink-muted">{meta}</div>
      )}
    </div>
  );
}
