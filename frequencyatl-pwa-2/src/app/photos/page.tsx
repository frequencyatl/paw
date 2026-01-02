import { SectionHeader } from "@/components/SectionHeader";
import { Card } from "@/components/Card";
import { BookmarkButton } from "@/components/BookmarkButton";
import { fetchJson } from "@/lib/fetcher";
import { getBaseUrl } from "@/lib/baseUrl";
import type { PostSummary } from "@/lib/types";

export const revalidate = 60 * 30;

export default async function PhotosPage() {
  const baseUrl = getBaseUrl();
  const items = await fetchJson<PostSummary[]>(`${baseUrl}/api/posts?kind=photo&limit=60`, { next: { revalidate } });

  return (
    <div>
      <SectionHeader title="Live Photos" subtitle="Galleries with zero creep — no EXIF/meta shown, just location." />
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((p) => (
          <Card
            key={p.url}
            href={`/article?url=${encodeURIComponent(p.url)}&kind=${p.kind}`}
            eyebrow="PHOTOS"
            title={p.title}
            subtitle={p.subtitle}
            // Per your request: no metadata beyond location.
            meta={p.location ?? ""}
          >
            <div className="flex items-center justify-end">
              <BookmarkButton url={p.url} title={p.title} kind={p.kind} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
