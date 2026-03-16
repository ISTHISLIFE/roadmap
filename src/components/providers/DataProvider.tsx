'use client';

import { useEffect } from 'react';
import { useRoadmapStore } from '@/store/roadmapStore';
import { useHabitStore } from '@/store/habitStore';

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { fetchRoadmaps, isLoaded: rLoaded } = useRoadmapStore();
  const { fetchHabits, isLoaded: hLoaded } = useHabitStore();

  useEffect(() => {
    fetchRoadmaps();
    fetchHabits();
  }, [fetchRoadmaps, fetchHabits]);

  if (!rLoaded || !hLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0a0a0b] text-[var(--color-text-muted)] animate-pulse">
        Syncing from Supabase...
      </div>
    );
  }

  return <>{children}</>;
}
