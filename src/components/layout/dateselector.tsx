'use client';

import { useAppStore } from '@/stores/useappstore';
import { cn } from '@/lib/utils';
import { useTranslations, useLocale } from '@/hooks/usetranslation';

export function DateSelector() {
  const t = useTranslations('date');
  const locale = useLocale();
  const activeDate = useAppStore(s => s.activeDate);
  const setActiveDate = useAppStore(s => s.setActiveDate);

  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i - 2);
    const day = d.getDate();
    const key = i === 2 ? 'today' : i === 1 ? 'yesterday' : i === 3 ? 'tomorrow' : d.toISOString().split('T')[0]!;
    const label = i === 2 ? t('today') : i === 1 ? t('yesterday') : i === 3 ? t('tomorrow') : d.toLocaleDateString(locale, { weekday: 'short' });
    return { key, label, day };
  });

  return (
    <div className="flex items-center gap-1 px-3 py-2 overflow-x-auto scrollbar-none">
      {dates.map(d => (
        <button
          key={d.key}
          onClick={() => setActiveDate(d.key)}
          className={cn(
            'flex flex-col items-center min-w-[52px] px-2.5 py-1.5 rounded-lg text-center transition-all border border-transparent',
            activeDate === d.key ? 'bg-[var(--brand-accent)] text-white' : 'text-[var(--text-2)] hover:bg-[var(--surface-2)]'
          )}
        >
          <span className="text-sm font-bold leading-tight">{d.day}</span>
          <span className="text-[10px] opacity-80 leading-tight mt-0.5">{d.label}</span>
        </button>
      ))}
    </div>
  );
}