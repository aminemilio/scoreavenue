'use client';

import { useNews } from '@/hooks/usenews';
import { useTranslations } from '@/hooks/usetranslation';
import Link from 'next/link';

export default function NewsPage() {
  const t = useTranslations();
  const { items: news, loading } = useNews();

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[var(--surface-2)]">
        <h1 className="text-base font-bold text-[var(--text)]">📰 News</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {!loading && news.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-[var(--text-3)]">
            <p className="text-sm">{t('common.no_data')}</p>
          </div>
        )}
        {news.map(item => (
          <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="block px-4 py-4 border-b border-[var(--border)] hover:bg-[var(--surface)] transition-colors">
            <div className="flex items-center gap-2 mb-2">
              {item.category === 'breaking' && (
                <span className="bg-[#FF3B30] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">BREAKING</span>
              )}
              {item.category === 'transfer' && (
                <span className="bg-[#F59E0B] text-black text-[9px] font-bold px-1.5 py-0.5 rounded">TRANSFER</span>
              )}
              {item.category === 'match' && (
                <span className="bg-[#22C55E] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">MATCH</span>
              )}
              <span className="text-[10px] text-[var(--text-3)]">{item.source}</span>
              <span className="text-[10px] text-[var(--border)] ml-auto">
                {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <h2 className="text-sm font-semibold text-[var(--text)] mb-1">{item.title}</h2>
            <p className="text-xs text-[var(--text-2)]">{item.summary}</p>
          </a>
        ))}
      </div>
    </div>
  );
}