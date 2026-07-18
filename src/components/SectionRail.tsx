import type { ReactNode } from 'react';

interface SectionRailProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionRail({ title, action, children }: SectionRailProps) {
  return (
    <section className="mb-10">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-text)] md:text-2xl">
          {title}
        </h2>
        {action}
      </div>
      <div className="rail-scroll flex gap-4 overflow-x-auto pb-2">{children}</div>
    </section>
  );
}
