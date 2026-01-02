import { NextRequest } from "next/server";
import { createEvent, type EventAttributes } from "ics";

export const runtime = "nodejs";

function toICSDate(d: Date): [number, number, number, number, number] {
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()];
}

export async function GET(req: NextRequest, ctx: { params: { id: string } }) {
  const sp = req.nextUrl.searchParams;
  const title = sp.get("title") ?? `Frequency ATL Event ${ctx.params.id}`;
  const startDateRaw = sp.get("startDate") ?? "";
  const location = sp.get("location") ?? "Atlanta, GA";
  const url = sp.get("url") ?? "";

  // Default to now if start date missing/bad.
  let start = new Date(startDateRaw);
  if (Number.isNaN(start.getTime())) start = new Date();

  // Default duration: 2 hours.
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

  const attrs: EventAttributes = {
    title,
    start: toICSDate(start),
    end: toICSDate(end),
    location,
    url: url || undefined,
    description: url ? `More info: ${url}` : undefined,
    productId: "frequencyatl.com/app",
  };

  const { error, value } = createEvent(attrs);
  if (error || !value) {
    return Response.json({ error: "Failed to generate calendar file" }, { status: 500 });
  }

  const safeName = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);

  return new Response(value, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename=frequencyatl-${safeName || ctx.params.id}.ics`,
      "cache-control": "public, max-age=3600",
    },
  });
}
