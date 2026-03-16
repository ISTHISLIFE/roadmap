import { create } from 'zustand';
import { Habit } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { createClient } from '@/lib/supabase/client';

interface HabitState {
  habits: Habit[];
  isLoaded: boolean;
  
  // Actions
  fetchHabits: () => Promise<void>;
  addHabit: (roadmapId: string, title: string, recurrence: Habit['recurrence']) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitCompletion: (id: string, dateKey: string) => void;
}

const supabase = createClient();

export const useHabitStore = create<HabitState>()((set, get) => ({
  habits: [],
  isLoaded: false,

  fetchHabits: async () => {
    if (get().isLoaded) return;
    const { data, error } = await supabase.from('habits').select('*');
    if (!error && data) {
      // Map from snake_case assuming we used it, but our schema uses roadmap_id
      const formatted = data.map(h => ({
        id: h.id,
        roadmapId: h.roadmap_id,
        title: h.title,
        recurrence: h.recurrence as any,
        completions: h.completions,
      }));
      set({ habits: formatted, isLoaded: true });
    }
  },

  addHabit: async (roadmapId, title, recurrence) => {
    const newHabit: Habit = {
      id: uuidv4(),
      roadmapId,
      title,
      recurrence,
      completions: {},
    };
    // Optimistic UI update
    set((state) => ({
      habits: [...state.habits, newHabit],
    }));
    // Sync to Supabase
    await supabase.from('habits').insert({
      id: newHabit.id,
      roadmap_id: newHabit.roadmapId,
      title: newHabit.title,
      recurrence: newHabit.recurrence,
      completions: newHabit.completions,
    });
  },

  updateHabit: async (id, updates) => {
    // Optimistic UI update
    set((state) => ({
      habits: state.habits.map((habit) =>
        habit.id === id ? { ...habit, ...updates } : habit
      ),
    }));
    
    // Sync to Supabase
    const dbUpdates: any = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.recurrence !== undefined) dbUpdates.recurrence = updates.recurrence;
    if (updates.completions !== undefined) dbUpdates.completions = updates.completions;
    
    await supabase.from('habits').update(dbUpdates).eq('id', id);
  },

  deleteHabit: async (id) => {
    // Optimistic UI update
    set((state) => ({
      habits: state.habits.filter((habit) => habit.id !== id),
    }));
    // Sync to Supabase
    await supabase.from('habits').delete().eq('id', id);
  },

  toggleHabitCompletion: async (id, dateKey) => {
    const state = get();
    const habitToUpdate = state.habits.find(h => h.id === id);
    if (!habitToUpdate) return;

    const currentStatus = !!habitToUpdate.completions[dateKey];
    const newCompletions = { ...habitToUpdate.completions };
    
    if (currentStatus) {
      delete newCompletions[dateKey];
    } else {
      newCompletions[dateKey] = true;
    }

    // Optimistic update
    set((state) => ({
      habits: state.habits.map((habit) =>
        habit.id === id ? { ...habit, completions: newCompletions } : habit
      ),
    }));

    // Sync to Supabase
    await supabase.from('habits').update({ completions: newCompletions }).eq('id', id);
  },
}));
