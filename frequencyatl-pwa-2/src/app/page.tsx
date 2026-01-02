import { SectionHeader } from "@/components/SectionHeader";
import { Card } from "@/components/Card";
import { BookmarkButton } from "@/components/BookmarkButton";
import { fetchJson } from "@/lib/fetcher";
import type { PostSummary } from "@/lib/types";
import { getBaseUrl } from "@/lib/baseUrl";

export const revalidate = 60 * 15;

async function getFeed(baseUrl: string) {
  const [news, features, photos] = await Promise.all([
    fetchJson<PostSummary[]>(`${baseUrl}/api/posts?kind=news&limit=6`, { next: { revalidate } }),
    fetchJson<PostSummary[]>(`${baseUrl}/api/posts?kind=feature&limit=6`, { next: { revalidate } }),
    fetchJson<PostSummary[]>(`${baseUrl}/api/posts?kind=photo&limit=6`, { next: { revalidate } }),
  ]);

  const combined = [...news, ...features, ...photos]
    .filter((x) => x.date)
    .sort((a, b) => (b.date! > a.date! ? 1 : -1))
    .slice(0, 18);

  return combined;
}

export default async function HomePage() {
  const baseUrl = getBaseUrl();
  const feed = await getFeed(baseUrl);

  return (
    <div>
      <SectionHeader title="Feed" subtitle="Fresh pulls from the site + live shots. No fluff." />
      <div className="grid gap-4 sm:grid-cols-2">
        {feed.map((p) => (
          <Card
            key={p.url}
            href={`/article?url=${encodeURIComponent(p.url)}&kind=${p.kind}`}
            eyebrow={p.kind.toUpperCase()}
            title={p.title}
            subtitle={p.subtitle}
            meta={
              p.kind === "photo"
                ? p.location ?? ""
                : [p.location, p.date ? new Date(p.date).toLocaleDateString() : undefined]
                    .filter(Boolean)
                    .join(" • ")
            }
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[color:var(--muted)]">Open</span>
              <BookmarkButton url={p.url} title={p.title} kind={p.kind} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
