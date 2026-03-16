'use client';

import { useState } from 'react';
import { useHabitStore } from '@/store/habitStore';
import { useRoadmapStore } from '@/store/roadmapStore';
import { Plus, Check, X } from 'lucide-react';
import { Habit } from '@/types';

export function HabitTracker() {
  const { activeRoadmapId, roadmaps, updateRoadmapTitle } = useRoadmapStore();
  const { habits, addHabit, toggleHabitCompletion, deleteHabit } = useHabitStore();
  
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRecurrence, setNewRecurrence] = useState<Habit['recurrence']>('daily');

  const activeRoadmap = roadmaps[activeRoadmapId];
  if (!activeRoadmap) return null;

  const currentHabits = habits.filter(h => h.roadmapId === activeRoadmapId);
  
  const getGMT11DateString = () => {
    const now = new Date();
    // Calculate GMT+11 by adding 11 hours to UTC epoch
    const gmt11Ms = now.getTime() + (11 * 60 * 60 * 1000);
    const gmt11Date = new Date(gmt11Ms);
    const yyyy = gmt11Date.getUTCFullYear();
    const MM = String(gmt11Date.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(gmt11Date.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${MM}-${dd}`;
  };

  const todayDateKey = getGMT11DateString();

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    addHabit(activeRoadmapId, newTitle.trim(), newRecurrence);
    setNewTitle('');
    setIsAdding(false);
  };

  const handleSetTarget = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val)) {
        useRoadmapStore.getState().updateRoadmapTarget(activeRoadmapId, val);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      
      {/* Daily Target Setting */}
      <div className="bg-[var(--color-surface-hover)] rounded-xl p-4 border border-[var(--color-surface-border)] relative">
         <h4 className="font-semibold text-sm mb-2">Roadmap Target</h4>
         <div className="flex items-center gap-3">
            <span className="text-sm text-[var(--color-text-muted)]">Daily Tasks Goal:</span>
            <input 
                type="number" 
                className="bg-[var(--color-surface)] border border-[var(--color-surface-border)] rounded px-2 py-1 w-20 text-center text-sm outline-none focus:border-[var(--color-primary)]"
                min={0}
                value={activeRoadmap.dailyTarget || 0}
                onChange={handleSetTarget}
            />
         </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-sm">Custom Habits</h4>
          <button 
            onClick={() => setIsAdding(true)}
            className="text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] transition-colors p-1"
          >
            <Plus size={16} />
          </button>
        </div>

        {isAdding && (
          <div className="bg-[var(--color-surface-hover)] rounded-xl p-3 border border-[var(--color-surface-border)] space-y-3">
            <input
              autoFocus
              className="w-full bg-[var(--color-surface)] border border-[var(--color-surface-border)] rounded px-3 py-1.5 text-sm outline-none focus:border-[var(--color-primary)] placeholder:text-[var(--color-text-muted)]"
              placeholder="E.g., Read documentation"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
            <div className="flex items-center justify-between">
              <select 
                className="bg-transparent text-sm text-[var(--color-text-muted)] outline-none cursor-pointer"
                value={newRecurrence}
                onChange={(e) => setNewRecurrence(e.target.value as any)}
              >
                <option value="daily" className="bg-[var(--color-surface)]">Daily</option>
                <option value="weekly" className="bg-[var(--color-surface)]">Weekly</option>
              </select>
              <div className="flex gap-2">
                <button onClick={() => setIsAdding(false)} className="text-[var(--color-text-muted)] hover:text-white"><X size={14}/></button>
                <button onClick={handleCreate} className="text-[var(--color-success)] hover:text-white"><Check size={14}/></button>
              </div>
            </div>
          </div>
        )}

        {currentHabits.length === 0 && !isAdding && (
          <div className="text-center py-6 text-sm text-[var(--color-text-muted)] border border-dashed border-[var(--color-surface-border)] rounded-xl">
            No habits yet.
          </div>
        )}

        <div className="space-y-3">
          {currentHabits.map((habit) => (
            <div key={habit.id} className="bg-[var(--color-surface-hover)] rounded-xl p-3 border border-[var(--color-surface-border)] relative group">
              
              <button 
                onClick={() => deleteHabit(habit.id)}
                className="absolute top-2 right-2 text-[var(--color-text-muted)] hover:text-[var(--color-danger)] opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>

              <div className="flex justify-between items-start mb-3 pr-4">
                <div>
                  <h5 className="font-medium text-sm leading-tight">{habit.title}</h5>
                  <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">{habit.recurrence}</span>
                </div>
                
                {/* Main toggle for TODAY (GMT+11) */}
                <button
                  onClick={() => toggleHabitCompletion(habit.id, todayDateKey)}
                  className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors shadow-sm
                    ${habit.completions[todayDateKey]
                      ? 'bg-[var(--color-success)] border-[var(--color-success)] text-[#0a0a0b]'
                      : 'border-[var(--color-text-muted)] hover:border-[var(--color-primary)]'
                    }`}
                >
                  {habit.completions[todayDateKey] && <Check size={16} strokeWidth={4} />}
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>

    </div>
  );
}
