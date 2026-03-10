import { supabase } from "@/lib/supabase/client";
import { useState } from "react";

export interface HabitHistoryEntry {
  habit_id: string;
  name: string;
  completed: boolean;
}

export interface DayHistory {
  date: string;
  entries: HabitHistoryEntry[];
  completedCount: number;
  totalCount: number;
}

export default function useHistory() {
  const [history, setHistory] = useState<DayHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dailyCompletions, setDailyCompletions] = useState<Record<string, number>>({});
  const [dailyTotals, setDailyTotals] = useState<Record<string, number>>({});
  const [currentStreak, setCurrentStreak] = useState(0);

  const fetchHistory = async () => {
    setIsLoading(true);

    const [allHabitsResult, allLogsResult] = await Promise.all([
      supabase
        .from("habits")
        .select("id, name, created_at, deleted_at")
        .order("created_at", { ascending: true }),
      supabase
        .from("habit_logs")
        .select("habit_id, logged_date")
        .order("logged_date", { ascending: false }),
    ]);

    if (allHabitsResult.error || allLogsResult.error) {
      console.error(
        "Error fetching history:",
        allHabitsResult.error ?? allLogsResult.error,
      );
      setIsLoading(false);
      return;
    }

    const habits = allHabitsResult.data ?? [];
    const logs = allLogsResult.data ?? [];

    const today = new Date().toISOString().split("T")[0];

    // Collect all unique past dates that have any logs (exclude today)
    const allDates = [...new Set(logs.map((l) => l.logged_date))]
      .filter((d) => d < today)
      .sort((a, b) => b.localeCompare(a));

    const completedByDate = new Map<string, Set<string>>();
    for (const log of logs) {
      if (!completedByDate.has(log.logged_date)) {
        completedByDate.set(log.logged_date, new Set());
      }
      completedByDate.get(log.logged_date)!.add(log.habit_id);
    }

    const days: DayHistory[] = allDates.map((date) => {
      const completedIds = completedByDate.get(date) ?? new Set();

      // Habits active on this date
      const activeOnDay = new Set(
        habits
          .filter((h) => {
            const created = h.created_at.split("T")[0];
            const deleted = h.deleted_at ? h.deleted_at.split("T")[0] : null;
            return created <= date && (deleted === null || deleted > date);
          })
          .map((h) => h.id)
      );

      // Union: active habits + logged habits (handles seeded/imported data)
      const habitIds = new Set([...activeOnDay, ...completedIds]);
      const habitMap = new Map(habits.map((h) => [h.id, h]));

      const entries: HabitHistoryEntry[] = [...habitIds]
        .map((id) => habitMap.get(id))
        .filter(Boolean)
        .map((h) => ({
          habit_id: h!.id,
          name: h!.name,
          completed: completedIds.has(h!.id),
        }));

      return {
        date,
        entries,
        completedCount: entries.filter((e) => e.completed).length,
        totalCount: entries.length,
      };
    });

    setHistory(days);

    // Weekly streak data (Mon–Sun of current week)
    const todayDate = new Date();
    const monday = new Date(todayDate);
    monday.setDate(todayDate.getDate() - ((todayDate.getDay() + 6) % 7));
    const weekDates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d.toISOString().split("T")[0];
    });

    const allHabits = allHabitsResult.data ?? [];
    const totals: Record<string, number> = {};
    for (const date of weekDates) {
      totals[date] = allHabits.filter((h) => {
        const created = h.created_at.split("T")[0];
        const deleted = h.deleted_at ? h.deleted_at.split("T")[0] : null;
        return created <= date && (deleted === null || deleted > date);
      }).length;
    }
    setDailyTotals(totals);

    const completions: Record<string, number> = {};
    const habitMap2 = new Map(allHabits.map((h) => [h.id, h]));
    for (const log of logs) {
      if (!weekDates.includes(log.logged_date)) continue;
      const habit = habitMap2.get(log.habit_id);
      if (!habit) continue;
      const created = habit.created_at.split("T")[0];
      const deleted = habit.deleted_at ? habit.deleted_at.split("T")[0] : null;
      if (created <= log.logged_date && (deleted === null || deleted > log.logged_date)) {
        completions[log.logged_date] = (completions[log.logged_date] ?? 0) + 1;
      }
    }
    setDailyCompletions(completions);

    // Current streak
    const allLogDates = new Set(logs.map((l) => l.logged_date));
    let streak = 0;
    const cursor = new Date(todayDate);
    while (true) {
      const dateStr = cursor.toISOString().split("T")[0];
      if (allLogDates.has(dateStr)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    setCurrentStreak(streak);
    setIsLoading(false);
  };

  return { history, isLoading, fetchHistory, dailyCompletions, dailyTotals, currentStreak };
}
