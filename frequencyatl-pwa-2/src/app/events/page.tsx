import { SectionHeader } from "@/components/SectionHeader";
import { Card } from "@/components/Card";
import { BookmarkButton } from "@/components/BookmarkButton";
import { fetchJson } from "@/lib/fetcher";
import { getBaseUrl } from "@/lib/baseUrl";
import type { EventSummary } from "@/lib/types";

export const revalidate = 60 * 15;

function googleCalLink(e: EventSummary) {
  if (!e.startDate) return undefined;
  const start = new Date(e.startDate);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // default 2h
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const details = encodeURIComponent(e.url);
  const location = encodeURIComponent(e.address ?? e.location ?? "");
  const text = encodeURIComponent(e.title);
  return `https://www.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${fmt(start)}/${fmt(end)}&details=${details}&location=${location}`;
}

function icsLink(baseUrl: string, e: EventSummary) {
  const qs = new URLSearchParams({
    title: e.title,
    startDate: e.startDate ?? "",
    location: e.address ?? e.location ?? "Atlanta, GA",
    url: e.url,
  });
  return `${baseUrl}/api/events/${e.id}/ics?${qs.toString()}`;
}

export default async function EventsPage() {
  const baseUrl = getBaseUrl();
  const events = await fetchJson<EventSummary[]>(`${baseUrl}/api/events?limit=60`, { next: { revalidate } });

  return (
    <div>
      <SectionHeader
        title="Atlanta Events"
        subtitle="Pulled from Bandsintown. Every show has an Add-to-Calendar button."
      />

      <div className="grid gap-4">
        {events.map((e) => (
          <Card
            key={e.id}
            href={e.url}
            eyebrow="EVENT"
            title={e.title}
            subtitle={e.venue}
            meta={[
              e.startDate ? new Date(e.startDate).toLocaleString() : undefined,
              e.location,
            ].filter(Boolean).join(" • ")}
          >
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
              <div className="flex gap-2 flex-wrap">
                <a
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm border border-border hover:border-ink/60"
                  href={icsLink(baseUrl, e)}
                >
                  Add to Calendar (.ics)
                </a>
                {googleCalLink(e) && (
                  <a
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm border border-border hover:border-ink/60"
                    href={googleCalLink(e)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Google Calendar
                  </a>
                )}
              </div>
              <BookmarkButton url={e.url} title={e.title} kind={"event"} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
