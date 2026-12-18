import React from 'react';
import { ChevronLeft, Inbox, LucideIcon } from 'lucide-react';

export interface Crumb {
  label: string;
  onClick?: () => void;
}

/** RTL breadcrumb trail: الرئيسية ‹ القسم ‹ ... The last crumb is the current page. */
export const Breadcrumbs: React.FC<{ items: Crumb[] }> = ({ items }) => (
  <nav aria-label="مسار التنقل" className="text-xs sm:text-sm font-bold text-ink-soft">
    <ol className="flex flex-wrap items-center gap-1">
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <li key={i} className="flex items-center gap-1 min-w-0">
            {c.onClick && !last ? (
              <button type="button" onClick={c.onClick} className="ds-focus hover:text-royal transition-colors cursor-pointer truncate max-w-[14rem] rounded">
                {c.label}
              </button>
            ) : (
              <span className={`truncate max-w-[18rem] ${last ? 'text-ink' : ''}`} aria-current={last ? 'page' : undefined}>{c.label}</span>
            )}
            {!last && <ChevronLeft className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden />}
          </li>
        );
      })}
    </ol>
  </nav>
);

/** Page title block used by every redesigned page. */
export const PageHeader: React.FC<{
  crumbs: Crumb[];
  icon?: LucideIcon;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}> = ({ crumbs, icon: Icon, title, description, actions }) => (
  <header className="mb-6 space-y-3">
    <Breadcrumbs items={crumbs} />
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <span className="w-12 h-12 shrink-0 rounded-2xl bg-navy text-white flex items-center justify-center shadow-sm">
            <Icon className="w-6 h-6" aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-black text-ink leading-snug">{title}</h1>
          {description && <p className="text-sm sm:text-base text-ink-soft font-semibold mt-1 max-w-3xl">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2 shrink-0">{actions}</div>}
    </div>
  </header>
);

/** Professional placeholder for a resource the lesson does not have. */
export const EmptyState: React.FC<{ icon?: LucideIcon; title: string; description: string; action?: React.ReactNode }> = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
}) => (
  <div className="bg-white border border-dashed border-line rounded-3xl py-14 px-6 text-center">
    <span className="mx-auto w-14 h-14 rounded-2xl bg-surface text-royal flex items-center justify-center mb-4">
      <Icon className="w-7 h-7" aria-hidden />
    </span>
    <h3 className="text-lg font-black text-ink">{title}</h3>
    <p className="text-sm text-ink-soft font-semibold mt-1 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

export const buttonStyles = {
  primary: 'ds-focus inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-royal hover:bg-royal-dark text-white text-sm font-black transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
  secondary: 'ds-focus inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-surface border border-line text-ink text-sm font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
};
