'use client';

import { useRoadmapStore } from '@/store/roadmapStore';
import { Roadmap } from '@/types';
import { Home, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';

export function Breadcrumbs() {
  const { roadmaps, activeRoadmapId, setActiveRoadmap } = useRoadmapStore();

  const breadcrumbs = useMemo(() => {
    const crumbs: Roadmap[] = [];
    let currentId: string | null = activeRoadmapId;
    
    while (currentId && roadmaps[currentId]) {
      const roadmap: Roadmap = roadmaps[currentId];
      crumbs.unshift(roadmap);
      currentId = roadmap.parentId;
    }
    
    return crumbs;
  }, [activeRoadmapId, roadmaps]);

  if (breadcrumbs.length <= 1) return null; // Don't show if on root

  return (
    <div className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-[var(--color-surface)]/80 backdrop-blur-md px-4 py-2 rounded-full border border-[var(--color-surface-border)] shadow-lg">
      <button 
        onClick={() => setActiveRoadmap(breadcrumbs[0].id)}
        className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] transition-colors"
      >
        <Home size={16} />
      </button>
      
      {breadcrumbs.map((crumb, idx) => {
        const isLast = idx === breadcrumbs.length - 1;
        if (idx === 0) return null; // Root already has home icon
        
        return (
          <div key={crumb.id} className="flex items-center gap-2">
            <ChevronRight size={14} className="text-[var(--color-surface-border)]" />
            <button
              onClick={() => setActiveRoadmap(crumb.id)}
              disabled={isLast}
              className={`text-sm font-medium transition-colors ${
                isLast ? 'text-[var(--color-text-main)] cursor-default' : 'text-[var(--color-text-muted)] hover:text-[var(--color-primary)]'
              }`}
            >
              {crumb.title}
            </button>
          </div>
        );
      })}
    </div>
  );
}
