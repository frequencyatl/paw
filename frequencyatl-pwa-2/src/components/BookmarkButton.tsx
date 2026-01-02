"use client";

import { useBookmarks } from "@/lib/bookmarks";

export function BookmarkButton({ url, title, kind }: { url: string; title: string; kind: string }) {
  const { isBookmarked, toggle } = useBookmarks();
  const active = isBookmarked(url);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        toggle({ url, title, kind });
      }}
      className={[
        "inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm border",
        active ? "border-accent bg-accent text-paper" : "border-border hover:border-ink/60",
      ].join(" ")}
      aria-pressed={active}
    >
      <span aria-hidden="true">{active ? "★" : "☆"}</span>
      {active ? "Saved" : "Save"}
    </button>
  );
}
