"use client";

import { useEffect, useMemo, useState } from "react";

type Bookmark = { url: string; title: string; kind: string; ts: number };

const KEY = "freq_bookmarks_v1";

function read(): Bookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Bookmark[]) : [];
  } catch {
    return [];
  }
}

function write(items: Bookmark[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(0, 200)));
}

export function useBookmarks() {
  const [items, setItems] = useState<Bookmark[]>([]);
  useEffect(() => setItems(read()), []);

  const api = useMemo(() => {
    const isBookmarked = (url: string) => items.some((b) => b.url === url);
    const toggle = (b: Omit<Bookmark, "ts">) => {
      setItems((prev) => {
        const exists = prev.some((x) => x.url === b.url);
        const next = exists ? prev.filter((x) => x.url !== b.url) : [{ ...b, ts: Date.now() }, ...prev];
        write(next);
        return next;
      });
    };
    return { items, isBookmarked, toggle };
  }, [items]);

  return api;
}
