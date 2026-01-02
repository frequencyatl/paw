import { NextRequest } from "next/server";
import * as cheerio from "cheerio";
import { BRAND } from "@/config/brand";
import type { EventSummary } from "@/lib/types";

export const runtime = "nodejs";

type Cache = { ts: number; data: EventSummary[] };
declare global {
  // eslint-disable-next-line no-var
  var __freq_events_cache: Cache | undefined;
}

function abs(url: string) {
  if (url.startsWith("http")) return url;
  return `https://www.bandsintown.com${url}`;
}

async function fetchEventDetails(eventUrl: string): Promise<Partial<EventSummary>> {
  try {
    const res = await fetch(eventUrl, {
      headers: { "user-agent": "frequencyatl-app/1.0" },
      next: { revalidate: 60 * 60 },
    });
    if (!res.ok) return {};
    const html = await res.text();
    const $ = cheerio.load(html);

    // Look for JSON-LD blocks
    const scripts = Array.from($('script[type="application/ld+json"]')).map((s) => $(s).text());
    for (const s of scripts) {
      try {
        const obj = JSON.parse(s);
        const cand = Array.isArray(obj) ? obj : [obj];
        const me = cand.find((x) => x && (x["@type"] === "MusicEvent" || x["@type"] === "Event"));
        if (!me) continue;
        const startDate = typeof me.startDate === "string" ? me.startDate : undefined;
        const venueName = me.location?.name;
        const address = me.location?.address
          ? [me.location.address.streetAddress, me.location.address.addressLocality, me.location.address.addressRegion]
              .filter(Boolean)
              .join(", ")
          : undefined;
        const location = me.location?.address
          ? [me.location.address.addressLocality, me.location.address.addressRegion].filter(Boolean).join(", ")
          : undefined;

        const lineup = me.performer
          ? (Array.isArray(me.performer) ? me.performer : [me.performer])
              .map((p: any) => (typeof p?.name === "string" ? p.name : undefined))
              .filter(Boolean)
          : undefined;

        return { startDate, venue: venueName, address, location, lineup };
      } catch {
        // ignore
      }
    }
    return {};
  } catch {
    return {};
  }
}

export async function GET(req: NextRequest) {
  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? "50"), 120);

  const cache = globalThis.__freq_events_cache;
  const now = Date.now();
  if (cache && now - cache.ts < 1000 * 60 * 10) {
    return Response.json(cache.data.slice(0, limit));
  }

  const res = await fetch(BRAND.sources.bandsintownCity, {
    headers: { "user-agent": "frequencyatl-app/1.0" },
    next: { revalidate: 60 * 15 },
  });

  if (!res.ok) return Response.json({ error: "Failed to fetch Bandsintown" }, { status: 502 });

  const html = await res.text();
  const $ = cheerio.load(html);

  // Grab unique /e/<id> links (event pages)
  const links = Array.from($('a[href^="/e/"]'))
    .map((a) => $(a).attr("href") || "")
    .filter((h) => /^\/e\/\d+/.test(h));

  const uniqueIds: string[] = [];
  const seen = new Set<string>();
  for (const href of links) {
    const id = href.match(/\/e\/(\d+)/)?.[1];
    if (!id) continue;
    if (seen.has(id)) continue;
    seen.add(id);
    uniqueIds.push(id);
  }

  const picked = uniqueIds.slice(0, limit);

  // Basic title/venue guess from link text on city page (not always perfect)
  const rough: Record<string, Partial<EventSummary>> = {};
  for (const id of picked) {
    const a = $(`a[href="/e/${id}"]`).first();
    const t = a.text().replace(/\s+/g, " ").trim();
    // Example: "Baroness 529 Bar Jan 01 - 7:00 PM 42"
    const m = t.match(/^(.*?)\s+([A-Za-z0-9'’\-\s.&]+)\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/i);
    rough[id] = {
      title: (m?.[1] ?? t).trim() || `Event ${id}`,
      venue: m?.[2]?.trim(),
      location: "Atlanta, GA",
    };
  }

  // Fetch details for first 30 events (keep this light)
  const detailedIds = picked.slice(0, Math.min(30, picked.length));
  const details = await Promise.all(detailedIds.map((id) => fetchEventDetails(abs(`/e/${id}`))));

  const events: EventSummary[] = picked.map((id) => {
    const base = rough[id] ?? {};
    const d = details[detailedIds.indexOf(id)] ?? {};
    return {
      id,
      title: (d as any).name ?? base.title ?? `Event ${id}`,
      url: abs(`/e/${id}`),
      startDate: (d as any).startDate,
      venue: (d as any).venue ?? base.venue,
      location: (d as any).location ?? base.location,
      address: (d as any).address,
      lineup: (d as any).lineup,
    };
  });

  globalThis.__freq_events_cache = { ts: now, data: events };

  return Response.json(events.slice(0, limit));
}
