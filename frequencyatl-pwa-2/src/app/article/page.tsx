import { SectionHeader } from "@/components/SectionHeader";
import { BookmarkButton } from "@/components/BookmarkButton";
import { fetchJson } from "@/lib/fetcher";
import { getBaseUrl } from "@/lib/baseUrl";
import type { PostSummary } from "@/lib/types";
import Image from "next/image";

export const revalidate = 60 * 30;

type Article = {
  summary: PostSummary;
  html: string;
  images: string[];
  location?: string;
};

export default async function ArticlePage({
  searchParams,
}: {
  searchParams: { url?: string; kind?: string };
}) {
  const url = searchParams.url ? decodeURIComponent(searchParams.url) : undefined;
  if (!url) {
    return <SectionHeader title="Missing article URL" subtitle="Try opening from the Feed." />;
  }

  const baseUrl = getBaseUrl();
  const data = await fetchJson<Article>(`${baseUrl}/api/article?url=${encodeURIComponent(url)}&kind=${encodeURIComponent(searchParams.kind ?? "")}`, {
    next: { revalidate },
  });

  return (
    <article className="max-w-3xl">
      <SectionHeader title={data.summary.title} subtitle={data.summary.subtitle} />
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <BookmarkButton url={data.summary.url} title={data.summary.title} kind={data.summary.kind} />
        <a className="text-sm underline" href={data.summary.url} target="_blank" rel="noreferrer">Open on website</a>
        {(data.location || data.summary.location) && (
          <span className="text-sm text-[color:var(--muted)]">📍 {(data.location || data.summary.location)}</span>
        )}
      </div>

      {data.images?.[0] && (
        <div className="mb-6 rounded-2xl overflow-hidden border border-border shadow-zine">
          <Image src={data.images[0]} alt="" width={1400} height={900} className="w-full h-auto" />
        </div>
      )}

      <div
        className="prose-zine text-base"
        dangerouslySetInnerHTML={{ __html: data.html }}
      />
    </article>
  );
}
