'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, BarChart2, CheckCircle2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { TaskAnalytics } from '@/components/features/TaskAnalytics';
import { HabitTracker } from '@/components/features/HabitTracker';

// Utility for easier tailwind class merging
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'analytics' | 'habits'>('analytics');

  return (
    <div
      className={cn(
        'h-screen flex flex-col bg-[var(--color-surface)] border-l border-[var(--color-surface-border)] transition-all duration-300 relative z-10',
        isOpen ? 'w-80' : 'w-16'
      )}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -left-4 top-6 bg-[var(--color-surface)] border border-[var(--color-surface-border)] rounded-full p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-surface-hover)] transition-colors"
      >
        {isOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* Tabs / Icons */}
      <div className="flex border-b border-[var(--color-surface-border)]">
        <button
          onClick={() => {
            setActiveTab('analytics');
            if (!isOpen) setIsOpen(true);
          }}
          className={cn(
            'flex-1 p-4 flex items-center justify-center gap-2 hover:bg-[var(--color-surface-hover)] transition-colors',
            activeTab === 'analytics' && isOpen ? 'text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
          )}
          title="Analytics"
        >
          <BarChart2 size={20} />
          {isOpen && <span className="font-medium text-sm">Analytics</span>}
        </button>
        <button
          onClick={() => {
            setActiveTab('habits');
            if (!isOpen) setIsOpen(true);
          }}
          className={cn(
            'flex-1 p-4 flex items-center justify-center gap-2 hover:bg-[var(--color-surface-hover)] transition-colors',
            activeTab === 'habits' && isOpen ? 'text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
          )}
          title="Habits"
        >
          <CheckCircle2 size={20} />
          {isOpen && <span className="font-medium text-sm">Habits</span>}
        </button>
      </div>

      {/* Content Area */}
      {isOpen && (
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {activeTab === 'analytics' ? (
            <TaskAnalytics />
          ) : (
            <HabitTracker />
          )}
        </div>
      )}
    </div>
  );
}
