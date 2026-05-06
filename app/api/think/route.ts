import { hasGroqKey, streamThoughts } from "@/lib/groq";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MOCK_LINES = [
  "Parsing query with heuristic parser (no key set).",
  "Pulling IRCTC availability for the requested route.",
  "Scanning 3 hotel aggregators — Agoda, MMT, Booking.",
  "Ranking by family-fit + proximity to landmarks.",
  "Assembling day-by-day plan with rest windows.",
  "Monitoring NTES, AccuWeather, GoMMT inventory.",
  "Ready. One tap below to commit via UPI.",
];

function encodeSSE(line: string): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify({ line })}\n\n`);
}

function sseEnd(): Uint8Array {
  return new TextEncoder().encode(`event: done\ndata: {}\n\n`);
}

export async function POST(req: Request) {
  const { brief } = (await req.json()) as { brief?: string };

  if (!hasGroqKey()) {
    const stream = new ReadableStream({
      async start(controller) {
        for (const line of MOCK_LINES) {
          controller.enqueue(encodeSSE(line));
          await new Promise((r) => setTimeout(r, 600));
        }
        controller.enqueue(sseEnd());
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  }

  const ac = new AbortController();
  req.signal?.addEventListener("abort", () => ac.abort());

  try {
    const groqStream = await streamThoughts(brief || "Planning a trip to India.", ac.signal);

    const proxied = new ReadableStream({
      async start(controller) {
        const reader = groqStream.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let currentLine = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            let idx: number;
            while ((idx = buffer.indexOf("\n")) !== -1) {
              const chunk = buffer.slice(0, idx).trim();
              buffer = buffer.slice(idx + 1);
              if (!chunk.startsWith("data:")) continue;
              const payload = chunk.slice(5).trim();
              if (payload === "[DONE]") {
                if (currentLine.trim()) controller.enqueue(encodeSSE(currentLine.trim()));
                controller.enqueue(sseEnd());
                controller.close();
                return;
              }
              try {
                const json = JSON.parse(payload);
                const delta = json?.choices?.[0]?.delta?.content || "";
                if (!delta) continue;
                currentLine += delta;
                while (currentLine.includes("\n")) {
                  const nl = currentLine.indexOf("\n");
                  const line = currentLine.slice(0, nl).trim();
                  currentLine = currentLine.slice(nl + 1);
                  if (line) controller.enqueue(encodeSSE(line));
                }
              } catch {
                // ignore malformed chunks
              }
            }
          }
          if (currentLine.trim()) controller.enqueue(encodeSSE(currentLine.trim()));
          controller.enqueue(sseEnd());
          controller.close();
        } catch (err) {
          controller.enqueue(encodeSSE(`(stream error: ${err instanceof Error ? err.message : "unknown"})`));
          controller.enqueue(sseEnd());
          controller.close();
        }
      },
    });

    return new Response(proxied, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encodeSSE(`(upstream failed: ${msg}) — falling back to mock`));
        for (const line of MOCK_LINES) controller.enqueue(encodeSSE(line));
        controller.enqueue(sseEnd());
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    });
  }
}
