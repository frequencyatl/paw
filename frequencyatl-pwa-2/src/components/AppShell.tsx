"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/config/brand";

const tabs = [
  { href: "/", label: "Feed" },
  { href: "/news", label: "News" },
  { href: "/features", label: "Features" },
  { href: "/photos", label: "Photos" },
  { href: "/events", label: "Events" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <span className="inline-block h-3 w-10 bg-accent" aria-hidden="true" />
            <div className="leading-tight">
              <div className="font-display font-extrabold tracking-tight">{BRAND.name}</div>
              <div className="text-xs text-[color:var(--muted)]">{BRAND.tagline}</div>
            </div>
          </Link>

          <nav className="hidden sm:flex items-center gap-1">
            {tabs.map((t) => {
              const active = pathname === t.href;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={[
                    "px-3 py-2 rounded-full text-sm border",
                    active ? "border-ink bg-ink text-paper" : "border-border hover:border-ink/60",
                  ].join(" ")}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="sm:hidden border-t border-border">
          <div className="no-scrollbar overflow-x-auto px-2 py-2 flex gap-2">
            {tabs.map((t) => {
              const active = pathname === t.href;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={[
                    "shrink-0 px-3 py-2 rounded-full text-sm border",
                    active ? "border-ink bg-ink text-paper" : "border-border hover:border-ink/60",
                  ].join(" ")}
                >
                  {t.label}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>

      <footer className="mt-10 border-t border-border">
        <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-[color:var(--muted)] flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} {BRAND.name}</div>
          <div className="flex gap-3">
            <a className="underline" href={BRAND.sources.siteBase} target="_blank" rel="noreferrer">Website</a>
            <a className="underline" href={`${BRAND.sources.siteBase}/submissions`} target="_blank" rel="noreferrer">Submissions</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
