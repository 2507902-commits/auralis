'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Library, Heart, Download, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { playlists } from '@/lib/mockData';
import { Logo } from './Logo';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/library', label: 'Your Library', icon: Library },
];

const libraryShortcuts = [
  { href: '/library?tab=liked', label: 'Liked Songs', icon: Heart },
  { href: '/library?tab=downloads', label: 'Downloads', icon: Download },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-[var(--color-border)] bg-[var(--color-void)] px-4 py-6 md:flex">
      <Link href="/" className="px-2">
        <Logo />
      </Link>

      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-[var(--color-surface-2)] text-[var(--color-text)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="h-px bg-[var(--color-border)]" />

      <div className="flex flex-col gap-1">
        {libraryShortcuts.map(({ href, label, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
        <button className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
          <PlusCircle size={18} />
          Create Playlist
        </button>
      </div>

      <div className="h-px bg-[var(--color-border)]" />

      <div className="flex flex-col gap-1 overflow-y-auto">
        <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">
          Playlists
        </p>
        {playlists.map((pl) => (
          <Link
            key={pl.id}
            href={`/playlist/${pl.id}`}
            className="truncate rounded-lg px-3 py-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            {pl.title}
          </Link>
        ))}
      </div>
    </aside>
  );
}
