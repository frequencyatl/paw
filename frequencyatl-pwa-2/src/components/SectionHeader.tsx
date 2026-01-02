export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-2 text-[color:var(--muted)]">{subtitle}</p>}
    </div>
  );
}
