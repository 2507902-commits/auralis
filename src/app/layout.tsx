import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';
import { TopNav } from '@/components/TopNav';
import { PlayerBar } from '@/components/PlayerBar';
import { MobileNav } from '@/components/MobileNav';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';

export const metadata: Metadata = {
  title: 'Auralis — Stream and download music',
  description:
    'Auralis is a modern music streaming and downloading platform: trending tracks, curated playlists, and offline listening.',
  manifest: '/manifest.json',
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#0b0c10',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="flex h-full min-h-screen flex-col bg-[var(--color-void)] text-[var(--color-text)]">
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopNav />
            <main className="flex-1 overflow-y-auto px-4 pb-24 pt-6 md:px-8 md:pb-6">
              {children}
            </main>
          </div>
        </div>
        <PlayerBar />
        <MobileNav />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
