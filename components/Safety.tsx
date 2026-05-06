const CARDS = [
  {
    kicker: "Never your payment",
    title: "Safarchii never touches your card.",
    detail:
      "Every booking completes on the provider's own checkout — Skyscanner for flights, Booking.com for stays. Your card details and travel data live with them, not us.",
    variant: "info" as const,
  },
  {
    kicker: "What we actually do",
    title: "We plan, price, and hand off.",
    detail:
      "We fetch real flights from Skyscanner and real stays from Booking.com, rank them against your brief, and build a day-by-day plan. The Book buttons route you to the exact offer you picked.",
    variant: "info" as const,
  },
  {
    kicker: "Escape hatch",
    title: "Human handoff, any time.",
    detail:
      "Reply 'agent' in-thread to pause the loop. Cancellations, refunds, and changes go through the provider — Skyscanner and Booking.com both have 24/7 customer support.",
    variant: "warning" as const,
  },
];

export function Safety() {
  return (
    <section
      id="safety"
      className="relative mb-24 md:mb-32 rounded-[2rem] p-8 md:p-14 overflow-hidden bg-gradient-to-br from-ink via-[oklch(24%_0.04_300)] to-plum text-bone"
    >
      <div
        aria-hidden
        className="absolute -top-[30%] -right-[10%] w-[520px] h-[520px] rounded-full"
        style={{ background: "radial-gradient(circle, oklch(74% 0.17 60 / 0.22), transparent 60%)" }}
      />
      <div className="relative">
        <div className="font-mono text-xs uppercase tracking-[0.18em] text-saffron mb-2">
          Why you can trust it
        </div>
        <h2 className="display text-4xl md:text-5xl mb-4">
          Agentic, but with <span className="italic text-saffron">seatbelts.</span>
        </h2>
        <p className="max-w-[60ch] text-white/80 text-base md:text-lg mb-10 leading-relaxed">
          Safarchii is a planning and discovery layer. Actual bookings — the money, the PNRs, the
          cancellation rights — live with Skyscanner and Booking.com. That clean split is what
          makes handing an agent your trip feel safe.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CARDS.map((c) => (
            <div
              key={c.title}
              className={`bg-white/[0.06] border rounded-2xl p-5 backdrop-blur-sm ${
                c.variant === "warning" ? "border-saffron/50" : "border-teal/40"
              }`}
            >
              <div
                className={`font-mono text-[0.68rem] uppercase tracking-[0.15em] mb-2 ${
                  c.variant === "warning" ? "text-saffron" : "text-teal"
                }`}
              >
                {c.kicker}
              </div>
              <h4 className="text-lg mb-2 text-bone leading-tight">{c.title}</h4>
              <p className="text-sm text-white/80 leading-relaxed">{c.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
