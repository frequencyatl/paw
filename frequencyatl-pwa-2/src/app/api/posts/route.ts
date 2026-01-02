import { NextRequest } from "next/server";
import * as cheerio from "cheerio";
import { BRAND } from "@/config/brand";
import type { PostKind, PostSummary } from "@/lib/types";

export const runtime = "nodejs";

const COLLECTION: Record<PostKind, string> = {
  news: "/musicnews",
  feature: "/features",
  photo: "/livephotos",
};

function abs(url: string) {
  if (url.startsWith("http")) return url;
  return `${BRAND.sources.siteBase}${url}`;
}

function normalizeDate(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  // Supports: "Dec 9, 2025" or "Ellen Arden 12/2/25"
  const m1 = raw.match(/([A-Za-z]{3,9})\s+(\d{1,2}),\s*(\d{4})/);
  if (m1) {
    const d = new Date(`${m1[1]} ${m1[2]}, ${m1[3]} 00:00:00`);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  const m2 = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m2) {
    const mm = m2[1].padStart(2, "0");
    const dd = m2[2].padStart(2, "0");
    const yyyy = m2[3].length === 2 ? `20${m2[3]}` : m2[3];
    const d = new Date(`${yyyy}-${mm}-${dd}T00:00:00`);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return undefined;
}

export async function GET(req: NextRequest) {
  const kind = (req.nextUrl.searchParams.get("kind") ?? "news") as PostKind;
  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? "24"), 80);

  const collection = COLLECTION[kind];
  const res = await fetch(`${BRAND.sources.siteBase}${collection}`, {
    headers: { "user-agent": "frequencyatl-app/1.0" },
    next: { revalidate: 60 * 30 },
  });

  if (!res.ok) {
    return Response.json({ error: `Failed to fetch ${collection}` }, { status: 502 });
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  // Grab candidate links that point to the collection detail pages.
  const anchors = Array.from($(`a[href^="${collection}/"]`)).slice(0, 400);

  const seen = new Set<string>();
  const items: PostSummary[] = [];

  for (const a of anchors) {
    const href = $(a).attr("href") || "";
    if (!href || href.includes("?")) continue;
    const title = $(a).text().replace(/\s+/g, " ").trim();
    if (!title || title.length < 3) continue;

    const url = abs(href);
    if (seen.has(url)) continue;
    seen.add(url);

    // try to infer author/date/subtitle from nearby text
    const block = $(a).closest("article, .summary-item, .list-item, li, .sqs-block");
    const contextText = block.text().replace(/\s+/g, " ").trim();
    const date = normalizeDate(contextText);
    const author = contextText.match(/Written By\s+([^\n]+?)\s+\d{1,2}\/\d{1,2}\/\d{2,4}/i)?.[1]?.trim()
      ?? contextText.match(/([A-Za-z]+\s+[A-Za-z]+)\s+\d{1,2}\/\d{1,2}\/\d{2,4}/)?.[1]?.trim();

    // subtitle: try first non-title sentence
    const subtitle =
      block.find("h2, h3, p").first().text().replace(/\s+/g, " ").trim() ||
      undefined;

    items.push({
      kind,
      title,
      url,
      date,
      author,
      subtitle: subtitle && subtitle !== title ? subtitle : undefined,
    });

    if (items.length >= limit) break;
  }

  // If we got very little, fall back to any internal links.
  if (items.length < Math.min(6, limit)) {
    const alt = Array.from($("a"))
      .map((a) => ({ href: $(a).attr("href") || "", text: $(a).text().trim() }))
      .filter((x) => x.href.startsWith(`${collection}/`) && x.text.length > 2);

    for (const x of alt) {
      const url = abs(x.href);
      if (seen.has(url)) continue;
      items.push({ kind, title: x.text.replace(/\s+/g, " ").trim(), url });
      if (items.length >= limit) break;
    }
  }

  return Response.json(items);
}
