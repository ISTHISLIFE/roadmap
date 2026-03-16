'use client';

import { useMemo, useState } from 'react';
import { useRoadmapStore } from '@/store/roadmapStore';
import { useHabitStore } from '@/store/habitStore';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, YAxis } from 'recharts';
import { format, subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TaskNodeData } from '@/types';

const PIE_COLORS = ['var(--color-success)', 'var(--color-surface-border)']; // Completed, Incomplete

export function TaskAnalytics() {
  const { roadmaps, activeRoadmapId } = useRoadmapStore();
  const { habits } = useHabitStore();
  const [weekOffset, setWeekOffset] = useState(0);

  const { barData, pieData, totalTasks, completedTasks, habitPieData, totalHabitCompletions } = useMemo(() => {
    const activeMapping = roadmaps[activeRoadmapId];
    if (!activeMapping) return { barData: [], pieData: [], totalTasks: 0, completedTasks: 0, habitPieData: [], totalHabitCompletions: 0 };

    const getAllTasks = (roadmapId: string, visited = new Set<string>()): { id: string, data: TaskNodeData }[] => {
      if (visited.has(roadmapId)) return [];
      visited.add(roadmapId);
      
      const rm = roadmaps[roadmapId];
      if (!rm) return [];
      
      const directTasks = rm.nodes.filter(n => n.type === 'task') as { id: string, data: TaskNodeData }[];
      const subjects = rm.nodes.filter(n => n.type === 'subject');
      
      const childTasks = subjects.flatMap(sub => getAllTasks(sub.id, visited));
      return [...directTasks, ...childTasks];
    };

    const tasks = getAllTasks(activeRoadmapId);
    
    // Bar Chart Logic (7 days)
    const baseDate = subDays(new Date(), Math.abs(weekOffset) * 7);
    const last7Days = Array.from({ length: 7 }).map((_, i) => subDays(baseDate, 6 - i));
    
    const barData = last7Days.map(date => {
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);
      
      const completedOnDay = tasks.filter(t => 
        t.data.isCompleted && 
        t.data.completedAt && 
        isWithinInterval(new Date(t.data.completedAt), { start: dayStart, end: dayEnd })
      ).length;

      return {
        name: format(date, 'EEE'), // Mon, Tue, etc
        completed: completedOnDay,
        fullDate: format(date, 'MMM d, yyyy')
      };
    });

    // Pie Chart Logic (all time for this roadmap recursively)
    const completed = tasks.filter(t => t.data.isCompleted).length;
    const incomplete = tasks.length - completed;

    const pieData = [
      { name: 'Completed', value: completed },
      { name: 'Incomplete', value: incomplete }
    ];

    // Habit Analytics calculation
    const activeHabits = habits.filter(h => h.roadmapId === activeRoadmapId);
    let totalHabitsCompleted = 0;
    
    // We'll count the last 7 days for habit potential completions (activeHabits.length * 7)
    // using GMT+11 dates to match the new habit tracker logic
    const getGMT11DateString = (offsetDays = 0) => {
      const now = new Date();
      const gmt11Ms = now.getTime() + (11 * 60 * 60 * 1000) - (offsetDays * 24 * 60 * 60 * 1000);
      const gmt11Date = new Date(gmt11Ms);
      const yyyy = gmt11Date.getUTCFullYear();
      const MM = String(gmt11Date.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(gmt11Date.getUTCDate()).padStart(2, '0');
      return `${yyyy}-${MM}-${dd}`;
    };
    const last7DaysKeys = Array.from({ length: 7 }).map((_, i) => getGMT11DateString(i));
    activeHabits.forEach(h => {
      last7DaysKeys.forEach(key => {
        if (h.completions[key]) totalHabitsCompleted++;
      });
    });

    const potentialHabitCompletions = activeHabits.length * 7;
    const missedHabits = Math.max(0, potentialHabitCompletions - totalHabitsCompleted);

    const habitPieData = potentialHabitCompletions > 0 ? [
      { name: 'Completed', value: totalHabitsCompleted },
      { name: 'Missed', value: missedHabits }
    ] : [];

    return { 
      barData, 
      pieData, 
      totalTasks: tasks.length, 
      completedTasks: completed,
      habitPieData,
      totalHabitCompletions: totalHabitsCompleted
    };
  }, [roadmaps, activeRoadmapId, weekOffset, habits]);

  const activeRoadmap = roadmaps[activeRoadmapId];

  if (!activeRoadmap) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      
      {/* Header & Overall Stats */}
      <div className="bg-[var(--color-surface-hover)] rounded-xl p-4 border border-[var(--color-surface-border)]">
        <h3 className="text-sm font-medium text-[var(--color-text-muted)] mb-1">Current Roadmap</h3>
        <p className="text-xl font-bold truncate">{activeRoadmap.title}</p>
        
        <div className="mt-4 flex items-end gap-2 text-sm text-[var(--color-text-muted)]">
          <span className="text-2xl font-bold text-[var(--color-success)]">{completedTasks}</span>
          <span className="pb-1">/ {totalTasks} tasks done</span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-[var(--color-background)] rounded-full h-2 mt-3 overflow-hidden">
          <div 
            className="bg-[var(--color-success)] h-2 transition-all duration-500 ease-out"
            style={{ width: `${totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100}%` }}
          />
        </div>
      </div>

      {/* 7-Day Bar Chart */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-sm">7-Day Activity</h4>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setWeekOffset(w => w - 1)}
              className="p-1 rounded bg-[var(--color-surface-hover)] border border-[var(--color-surface-border)] hover:text-[var(--color-text-main)] transition-colors text-[var(--color-text-muted)]"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-xs text-[var(--color-text-muted)] min-w-[50px] text-center">
              {weekOffset === 0 ? 'This Wk' : `${Math.abs(weekOffset)} Wk ago`}
            </span>
            <button 
              onClick={() => setWeekOffset(w => Math.min(0, w + 1))}
              disabled={weekOffset === 0}
              className="p-1 rounded bg-[var(--color-surface-hover)] border border-[var(--color-surface-border)] hover:text-[var(--color-text-main)] transition-colors text-[var(--color-text-muted)] disabled:opacity-30 disabled:hover:text-[var(--color-text-muted)]"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="h-40 w-full bg-[var(--color-surface)]/50 rounded-xl p-2 border border-[var(--color-surface-border)]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} 
                dy={5}
              />
              <YAxis 
                hide 
                domain={[0, 'dataMax + 1']} 
              />
              <Tooltip 
                cursor={{ fill: 'var(--color-surface-hover)' }}
                contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-surface-border)', borderRadius: '8px', fontSize: '12px' }}
                formatter={(val: any) => [`${val} tasks`, 'Completed']}
                labelFormatter={(label, data) => data[0]?.payload?.fullDate || label}
              />
              <Bar 
                dataKey="completed" 
                fill="var(--color-primary)" 
                radius={[4, 4, 0, 0]} 
                maxBarSize={40}
              >
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.completed > 0 ? "var(--color-primary)" : "var(--color-surface-border)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Global Pie Chart */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm">Task Completion Ratio</h4>
        <div className="h-40 w-full bg-[var(--color-surface)]/50 rounded-xl p-2 border border-[var(--color-surface-border)] flex items-center">
          <ResponsiveContainer width="50%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={45}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-surface-border)', borderRadius: '8px', fontSize: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1 flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[var(--color-success)]" />
              <span className="text-[var(--color-text-muted)]">Completed ({completedTasks})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[var(--color-surface-border)]" />
              <span className="text-[var(--color-text-muted)]">Incomplete ({Math.max(0, totalTasks - completedTasks)})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Habit Completion Ratio (7 Days) */}
      {habitPieData.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm">Habit Completion (Last 7 Days)</h4>
          <div className="h-40 w-full bg-[var(--color-surface)]/50 rounded-xl p-2 border border-[var(--color-surface-border)] flex items-center">
            <ResponsiveContainer width="50%" height="100%">
              <PieChart>
                <Pie
                  data={habitPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={45}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {habitPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-surface-border)', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 flex flex-col gap-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-success)]" />
                <span className="text-[var(--color-text-muted)]">Completed ({totalHabitCompletions})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-surface-border)]" />
                <span className="text-[var(--color-text-muted)]">Missed ({habitPieData[1]?.value || 0})</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
