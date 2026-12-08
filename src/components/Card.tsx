import type { ReactNode } from 'react';

export default function Card({ title, right, children, className = '' }: {
  title?: string; right?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={`bg-card border border-border rounded-2xl p-4 ${className}`}>
      {(title || right) && (
        <div className="flex items-center justify-between mb-3">
          {title && <h2 className="eyebrow">{title}</h2>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}
