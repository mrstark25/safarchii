import { hasGroqKey } from "@/lib/groq";
import { Topbar } from "@/components/Topbar";
import { Hero } from "@/components/Hero";
import { TripComposer } from "@/components/TripComposer";
import { AgentRoot } from "@/components/AgentRoot";
import { HowItWorks } from "@/components/HowItWorks";
import { Safety } from "@/components/Safety";
import { SampleTrips } from "@/components/SampleTrips";

export default function HomePage() {
  const aiConnected = hasGroqKey();

  return (
    <>
      <Topbar aiConnected={aiConnected} />
      <main className="shell">
        <Hero />
        <TripComposer />
        <AgentRoot />
        <HowItWorks />
        <Safety />
        <SampleTrips />
      </main>
      <footer className="shell border-t border-hairline py-10 mt-0 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-sm text-ink-muted">
        <div>
          <span className="italic text-ink-soft font-serif">Safarchii</span> is a worldwide AI travel agent.
          Flights from <a className="underline decoration-crimson underline-offset-2 hover:text-ink" href="https://www.skyscanner.net" target="_blank" rel="noopener noreferrer">Skyscanner</a>,
          stays from <a className="underline decoration-crimson underline-offset-2 hover:text-ink" href="https://www.booking.com" target="_blank" rel="noopener noreferrer">Booking.com</a>.
          Final pricing confirmed at the provider&apos;s own checkout.
        </div>
        <div className="font-mono text-[0.68rem] tracking-[0.12em] uppercase text-ink-muted">
          Built with ❤️
        </div>
      </footer>
    </>
  );
}
