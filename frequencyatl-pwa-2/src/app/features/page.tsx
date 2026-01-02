import { SectionHeader } from "@/components/SectionHeader";
import { Card } from "@/components/Card";
import { BookmarkButton } from "@/components/BookmarkButton";
import { fetchJson } from "@/lib/fetcher";
import { getBaseUrl } from "@/lib/baseUrl";
import type { PostSummary } from "@/lib/types";

export const revalidate = 60 * 30;

export default async function FeaturesPage() {
  const baseUrl = getBaseUrl();
  const items = await fetchJson<PostSummary[]>(`${baseUrl}/api/posts?kind=feature&limit=40`, { next: { revalidate } });

  return (
    <div>
      <SectionHeader title="Local Features" subtitle="Longform, scene reports, interviews. The good stuff." />
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((p) => (
          <Card
            key={p.url}
            href={`/article?url=${encodeURIComponent(p.url)}&kind=${p.kind}`}
            eyebrow="FEATURE"
            title={p.title}
            subtitle={p.subtitle}
            meta={[p.author, p.date ? new Date(p.date).toLocaleDateString() : undefined].filter(Boolean).join(" • ")}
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
