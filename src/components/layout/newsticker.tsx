'use client';

import { useState, useEffect } from 'react';
import { useNews } from '@/hooks/usenews';

export function NewsTicker() {
  const { items } = useNews();
  const [currentIndex, setCurrentIndex] = useState(0);

  const fresh = items.filter((n) => n.category === 'breaking');
  const pool = (fresh.length ? fresh : items).slice(0, 6);

  useEffect(() => {
    if (pool.length < 2) return;
    const interval = setInterval(() => setCurrentIndex((prev) => (prev + 1) % pool.length), 6000);
    return () => clearInterval(interval);
  }, [pool.length]);

  if (pool.length === 0) return null;
  const current = pool[currentIndex % pool.length];
  const isBreaking = current.category === 'breaking';

  return (
    <a
      href={current.url}
      target="_blank"
      rel="noopener noreferrer"
      className="border-b px-4 py-1.5 flex items-center gap-2 hover:opacity-90"
      style={{ backgroundColor: 'color-mix(in srgb, var(--live) 8%, var(--surface))', borderColor: 'color-mix(in srgb, var(--live) 25%, transparent)' }}
    >
      <span
        className={`text-white text-[10px] font-bold px-2 py-0.5 rounded flex-shrink-0 ${isBreaking ? 'bg-[#FF3B30] animate-pulse' : 'bg-[var(--brand-accent)]'}`}
      >
        {isBreaking ? 'BREAKING' : 'NEWS'}
      </span>
      <p className="text-xs text-[var(--text)] font-medium truncate flex-1 min-w-0">{current.title}</p>
      <span className="text-[10px] text-[var(--text-3)] flex-shrink-0">{current.source}</span>
    </a>
  );
}
