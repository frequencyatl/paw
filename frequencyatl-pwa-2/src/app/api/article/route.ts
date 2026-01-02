import { NextRequest } from "next/server";
import * as cheerio from "cheerio";
import { BRAND } from "@/config/brand";
import type { PostKind, PostSummary } from "@/lib/types";

export const runtime = "nodejs";

function cleanHtml($: cheerio.CheerioAPI, root: cheerio.Cheerio<cheerio.Element>) {
  root.find("script, style, noscript, iframe").remove();
  // Remove Squarespace buttons / share widgets if present
  root.find(".sqs-share-buttons, .sqs-editable-button, .sqs-block-button-container").remove();
  // Tighten spacing by removing empty paragraphs
  root.find("p").each((_, p) => {
    const t = $(p).text().replace(/\s+/g, "");
    if (!t) $(p).remove();
  });
  return root.html() ?? "";
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  const kind = (req.nextUrl.searchParams.get("kind") ?? "news") as PostKind;

  if (!url || !url.startsWith("http")) {
    return Response.json({ error: "Missing url" }, { status: 400 });
  }

  // Safety: only allow frequencyatl.com
  if (!url.startsWith(BRAND.sources.siteBase)) {
    return Response.json({ error: "URL not allowed" }, { status: 400 });
  }

  const res = await fetch(url, {
    headers: { "user-agent": "frequencyatl-app/1.0" },
    next: { revalidate: 60 * 60 },
  });

  if (!res.ok) return Response.json({ error: "Fetch failed" }, { status: 502 });

  const html = await res.text();
  const $ = cheerio.load(html);

  const title =
    $("h1").first().text().replace(/\s+/g, " ").trim() ||
    $("title").text().replace(/\s+/g, " ").trim() ||
    "Untitled";

  const subtitle =
    $("h2").first().text().replace(/\s+/g, " ").trim() ||
    undefined;

  // Choose the most likely content container
  const container =
    $("article").first().length ? $("article").first()
    : $("main").first().length ? $("main").first()
    : $("#page").first().length ? $("#page").first()
    : $("body").first();

  // Try to isolate the body of the post within Squarespace layouts
  let content =
    container.find(".sqs-layout").first().length ? container.find(".sqs-layout").first()
    : container.find(".content").first().length ? container.find(".content").first()
    : container;

  // Remove nav/footer area if it slipped in
  content.find("header, nav, footer").remove();

  const images = Array.from(content.find("img"))
    .map((img) => $(img).attr("src") || $(img).attr("data-src") || "")
    .filter(Boolean)
    .filter((src) => !src.startsWith("data:"))
    .slice(0, 30);

  // Location heuristic: first occurrence of "at VENUE" or " - City, ST"
  const text = content.text().replace(/\s+/g, " ").trim();
  const loc =
    text.match(/at\s+([A-Za-z0-9'’\-\s.&]+)\s+(Atlanta,\s*GA)/i)?.[0]
    ?? text.match(/(Atlanta,\s*GA)/i)?.[1];

  const cleaned = cleanHtml($, content);

  const summary: PostSummary = {
    kind,
    title,
    url,
    subtitle: subtitle && subtitle !== title ? subtitle : undefined,
  };

  return Response.json({
    summary,
    html: cleaned,
    images,
    location: loc || undefined,
  });
}
