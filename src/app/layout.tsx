import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/ui/Sidebar';

export const metadata: Metadata = {
  title: 'Roadmap - Visual Planning',
  description: 'A modern visual planning board for roadmaps and habits.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex h-screen overflow-hidden bg-[var(--color-background)] text-[var(--color-text-main)]">
        {/* Main Canvas Area */}
        <main className="flex-1 relative">
          {children}
        </main>
        
        {/* Fixed Sidebar */}
        <Sidebar />
      </body>
    </html>
  );
}
