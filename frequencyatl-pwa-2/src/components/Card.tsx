import Link from "next/link";

export function Card({
  href,
  eyebrow,
  title,
  subtitle,
  meta,
  children,
}: {
  href?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  children?: React.ReactNode;
}) {
  const content = (
    <div className="rounded-2xl border border-border bg-paper shadow-zine p-4 hover:shadow-none transition-shadow">
      {eyebrow && <div className="text-xs tracking-widest uppercase text-[color:var(--muted)]">{eyebrow}</div>}
      <div className="mt-2 font-display text-xl font-extrabold tracking-tight">{title}</div>
      {subtitle && <div className="mt-1 text-sm text-[color:var(--muted)]">{subtitle}</div>}
      {meta && <div className="mt-3 text-xs text-[color:var(--muted)]">{meta}</div>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );

  if (!href) return content;

  const isExternal = href.startsWith("http");
  return (
    <Link href={href} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noreferrer" : undefined}>
      {content}
    </Link>
  );
}
